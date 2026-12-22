import assert from "node:assert/strict";
import test from "node:test";
import {
  createAdminTimeBlockSchema,
  createRoomSchema,
  parseCheckboxFlag,
  parseFacilitiesInput,
  updateRoomBlockSchema,
  utilizationFilterSchema,
} from "../lib/admin/validation.ts";

const SAMPLE_UUID = "11111111-1111-4111-8111-111111111111";

test("normalizes room codes, parses facilities, and validates room CRUD input", () => {
  const valid = createRoomSchema.safeParse({
    code: " bk-9 ",
    nameMs: "Bilik Kuliah 9",
    nameEn: "Lecture Room 9",
    floorId: SAMPLE_UUID,
    roomType: "Lecture Room",
    capacity: "45",
    facilities: "Projector, Whiteboard, projector\nAir-conditioning , ",
    isBookable: true,
  });

  assert.equal(valid.success, true);
  if (valid.success) {
    assert.equal(valid.data.code, "BK-9");
    assert.equal(valid.data.capacity, 45);
    assert.deepEqual(valid.data.facilities, [
      "Projector",
      "Whiteboard",
      "Air-conditioning",
    ]);
  }

  // Blank capacity and English name stay null
  const optionalBlank = createRoomSchema.safeParse({
    code: "BT7",
    nameMs: "Bilik Tutorial 7",
    nameEn: "   ",
    floorId: SAMPLE_UUID,
    roomType: "Tutorial Room",
    capacity: "",
    facilities: "",
    isBookable: false,
  });
  assert.equal(optionalBlank.success, true);
  if (optionalBlank.success) {
    assert.equal(optionalBlank.data.nameEn, null);
    assert.equal(optionalBlank.data.capacity, null);
    assert.deepEqual(optionalBlank.data.facilities, []);
  }

  // Invalid characters in code or non-positive capacity rejected
  assert.equal(
    createRoomSchema.safeParse({
      code: "BK 9!",
      nameMs: "Bilik Kuliah 9",
      floorId: SAMPLE_UUID,
      roomType: "Lecture Room",
      capacity: "",
      isBookable: true,
    }).success,
    false,
  );
  assert.equal(
    createRoomSchema.safeParse({
      code: "BK9",
      nameMs: "Bilik Kuliah 9",
      floorId: SAMPLE_UUID,
      roomType: "Lecture Room",
      capacity: "0",
      isBookable: true,
    }).success,
    false,
  );

  assert.deepEqual(parseFacilitiesInput("WiFi,  HDMI , wifi"), ["WiFi", "HDMI"]);
  assert.equal(parseCheckboxFlag("true"), true);
  assert.equal(parseCheckboxFlag("on"), true);
  assert.equal(parseCheckboxFlag("false"), false);
  assert.equal(parseCheckboxFlag(""), false);
});

test("validates admin time-slot blocks without 1-day lead-time restriction", () => {
  // Same-day or historical date is allowed for admin blocks within 08:00-22:00
  const ok = createAdminTimeBlockSchema.safeParse({
    roomId: SAMPLE_UUID,
    bookingDate: "2026-12-22",
    startTime: "08:00",
    endTime: "12:30",
    reason: "Maintenance",
    forceOverride: true,
  });
  assert.equal(ok.success, true);

  // Outside operating hours rejected
  assert.equal(
    createAdminTimeBlockSchema.safeParse({
      roomId: SAMPLE_UUID,
      bookingDate: "2026-12-22",
      startTime: "07:30",
      endTime: "09:00",
      reason: "",
      forceOverride: false,
    }).success,
    false,
  );

  // End before start rejected
  assert.equal(
    createAdminTimeBlockSchema.safeParse({
      roomId: SAMPLE_UUID,
      bookingDate: "2026-12-22",
      startTime: "14:00",
      endTime: "14:00",
      reason: "",
      forceOverride: false,
    }).success,
    false,
  );
});

test("validates room blocking and utilization date-range bounds", () => {
  assert.equal(
    updateRoomBlockSchema.safeParse({
      roomId: SAMPLE_UUID,
      isBlocked: true,
      blockReason: "Air-conditioning repair",
    }).success,
    true,
  );

  assert.equal(
    utilizationFilterSchema.safeParse({
      from: "2026-12-22",
      to: "2026-12-28",
      block: "Blok A",
    }).success,
    true,
  );

  // Reversed range rejected
  assert.equal(
    utilizationFilterSchema.safeParse({
      from: "2026-12-28",
      to: "2026-12-22",
    }).success,
    false,
  );

  // > 90 days rejected
  assert.equal(
    utilizationFilterSchema.safeParse({
      from: "2026-01-01",
      to: "2026-05-01",
    }).success,
    false,
  );
});
