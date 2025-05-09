import { FastMCP } from "fastmcp";
import { z } from "zod";
import { chromium } from "playwright";
import { Toshokan } from "./lib/Toshokan.js";

const server = new FastMCP({
  name: "Toshokan MCP Server",
  version: "1.0.0",
  instructions: "このサーバーは図書館の予約サービスを利用して、借りている本の一覧取得したり、予約状況を確認したり、新しく予約したりすることができます。",
});

const getRentalListPage = async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const toshokan = new Toshokan(page);
  await toshokan.login();
  const rentalListPage = await toshokan.getRentalListPage();
  await browser.close();
  return rentalListPage;
}

const getReserveListPage = async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const toshokan = new Toshokan(page);
  await toshokan.login();
  const reserveListPage = await toshokan.getReserveListPage();
  await browser.close();
  return reserveListPage;
}

server.addTool({
  name: "RentalList",
  description: "借りている本のリストを返します。",
  parameters: z.object({}),
  execute: async (_args, _context) => {
    const rentalListPage = await getRentalListPage();
    return JSON.stringify(rentalListPage.items.map((item) => {
      return {
        title: item.title,
        dueDate: item.dueDate,
        isExtensible: item.isExtensible,
        conum: item.conum
      };
    }));
  }
});

server.addTool({
  name: "ReserveList",
  description: "予約している本のリストを返します。",
  parameters: z.object({}),
  execute: async (_args, _context) => {
    const reserveListPage = await getReserveListPage();
    return JSON.stringify(reserveListPage.items.map((item) => {
      return {
        title: item.title,
        status: item.status,
        reservationDate: item.reservationDate,
        rank: item.rank,
        totalCopies: item.totalCopies
      };
    }));
  }
});

server.addTool({
  name: "RentalExtension",
  description: "貸出を延長します。",
  parameters: z.object({
    conum: z.string()
  }),
  execute: async (args, _context) => {
    const browser = await chromium.launch();
    const page = await browser.newPage();
    const toshokan = new Toshokan(page);
    await toshokan.login();
    const rentalExtensionCompletePage = await toshokan.extend(args.conum);
    await browser.close();
    return JSON.stringify({
      success: rentalExtensionCompletePage.success,
      item: {
        title: rentalExtensionCompletePage.items[0].title,
        dueDate: rentalExtensionCompletePage.items[0].dueDate,
        borrowDate: rentalExtensionCompletePage.items[0].borrowDate
      }
    });
  }
});

server.addTool({
  name: "Search",
  description: "本を検索します。",
  parameters: z.object({
    title: z.string().optional().describe("本のタイトル"),
    isbn: z.string().optional().describe("ISBN")
  }),
  execute: async (args, _context) => {
    const browser = await chromium.launch();
    const page = await browser.newPage();
    const toshokan = new Toshokan(page);
    await toshokan.login();
    const detailResultPage = await toshokan.search({ keyword: args.title, isbn: args.isbn });
    if(detailResultPage.items.length === 0) {
      throw new Error("本が見つかりません");
    }
    return JSON.stringify(detailResultPage.items.map((item) => {
      return {
        title: item.title,
        author: item.author,
        publisher: item.publisher,
        publicationYear: item.publicationYear,
        coverImageUrl: item.coverImageUrl,
        link: item.link,
        available: item.available,
        materialType: item.materialType
      };
    }));
  }
});

server.addTool({
  name: "Reserve",
  description: "本を予約します。",
  parameters: z.object({
    link: z.string()
  }),
  execute: async (args, _context) => {
    const browser = await chromium.launch();
    const page = await browser.newPage();
    const toshokan = new Toshokan(page);
    await toshokan.login();
    const reserveCartPage = await toshokan.addToCart({ link: args.link });
    const reserveCompletePage = await toshokan.confirm({
      token: reserveCartPage.token,
      location: process.env.RESERVE_LOCATION!,
      contact: process.env.RESERVE_CONTACT!
    });
    await browser.close();
    return JSON.stringify({
      success: reserveCompletePage.success,
      item: {
        title: reserveCompletePage.items[0].title,
        author: reserveCompletePage.items[0].author
      }
    });
  }
});

const cursor_supports_resources = false;
if(cursor_supports_resources){
  // https://forum.cursor.com/t/cursor-mcp-resource-feature-support/50987
  server.addResource({
    name: "borrowed-items-resource",
    uri: "resources://borrowed-items",
    mimeType: "application/json",
    description: "借りている本の一覧を返します。",
    load: async () => {
      const rentalListPage = await getRentalListPage();
      return rentalListPage.items.map((item) => {
        return {
          text: JSON.stringify({
            title: item.title,
            dueDate: item.dueDate,
            isExtensible: item.isExtensible
          })
        };
      });
    },
  });
}

server.start({
  transportType: "stdio",
});
