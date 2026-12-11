import { BadRequestException } from "@nestjs/common";

import { VehiclesController } from "./vehicles.controller";

jest.mock("../auth/guards/jwt-auth.guard", () => ({ JwtAuthGuard: class {} }));
jest.mock("../access-control/guards/permissions.guard", () => ({ PermissionsGuard: class {} }));
jest.mock("./vehicles.service", () => ({ VehiclesService: class {} }));
jest.mock("@nestjs/typeorm", () => ({ InjectRepository: () => () => undefined }));

describe("VehiclesController.create", () => {
  const create = jest.fn().mockResolvedValue({ id: "v1" });
  const controller = new VehiclesController({ create } as never);
  const dto = { licensePlate: "H-RR 1472", description: "Busche" };

  beforeEach(() => create.mockClear());

  it("rejects a super-admin without branch instead of failing in the database", () => {
    expect(() => controller.create(dto, { user: { role: "MANAGER", branchId: null } } as never)).toThrow(BadRequestException);
    expect(create).not.toHaveBeenCalled();
  });

  it("uses the branch a super-admin picked", async () => {
    await controller.create({ ...dto, branchId: "b-picked" }, { user: { role: "MANAGER", branchId: null } } as never);
    expect(create).toHaveBeenCalledWith(dto, "b-picked");
  });

  it("pins branch users to their own branch", async () => {
    await controller.create({ ...dto, branchId: "b-other" }, { user: { role: "MANAGER", branchId: "b-own" } } as never);
    expect(create).toHaveBeenCalledWith(dto, "b-own");
  });
});
