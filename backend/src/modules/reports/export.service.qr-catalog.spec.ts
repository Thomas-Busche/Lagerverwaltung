import { ExportService } from "./export.service";
import { SystemConfigService } from "../system-config/system-config.service";
import { Item } from "../items/entities/item.entity";

jest.mock("@nestjs/typeorm", () => ({ InjectRepository: () => () => undefined }));

const setContent = jest.fn();
jest.mock("../../common/utils/puppeteer-launch.util", () => ({
  launchPdfBrowser: jest.fn(async () => ({
    newPage: async () => ({ setContent, pdf: async () => Buffer.from("pdf") }),
    close: async () => undefined,
  })),
}));

const item = (code: string, productGroup: string, description: string, descriptionSecondary?: string) =>
  ({ code, productGroup, manufacturer: "", description, descriptionSecondary }) as unknown as Item;

describe("ExportService.renderHtmlToPdf (QR-Katalog)", () => {
  beforeEach(() => setContent.mockClear());

  const service = () => {
    const defaultTemplate = (SystemConfigService.prototype as any).getDefaultPdfHtmlTemplate.call({});
    const config = {
      getPdfHtmlTemplate: async () => defaultTemplate,
      getCompanyConfig: async () => ({ name: "Firma" }),
    } as unknown as SystemConfigService;
    return new ExportService(config);
  };

  it("gibt jede Warengruppe direkt über ihren Artikeln aus", async () => {
    await service().renderHtmlToPdf(
      [
        item("T-1", "Toshiba Ersatzteil", "Walze"),
        item("R-2", "Ricoh Verbrauchsmaterial", "Toner"),
        item("R-1", "Ricoh Ersatzteil", "ADF Feed Roller", "IM350f"),
      ],
      "H-RR 1472",
      "Thomas",
    );
    const html: string = setContent.mock.calls[0][0];
    const order = ["Ricoh Ersatzteil", "R-1", "Ricoh Verbrauchsmaterial", "R-2", "Toshiba Ersatzteil", "T-1"].map((t) =>
      html.indexOf(t),
    );
    expect(order.every((pos) => pos >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(html).toContain("ADF Feed Roller — IM350f");
    expect(html).toContain("<strong>Fahrzeug:</strong> H-RR 1472");
    expect(html).toContain("<strong>Monteur:</strong> Thomas");
    expect(html).not.toMatch(/\{\{/);
  });
});
