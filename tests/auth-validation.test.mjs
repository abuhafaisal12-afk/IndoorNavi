import assert from "node:assert/strict";
import test from "node:test";
import {
  isUniversityEmail,
  safeRedirectPath,
  signInSchema,
  signUpSchema,
} from "../lib/auth/validation.ts";
import {
  intersectRoomMatches,
  tokenizeRoomQuery,
} from "../lib/rooms/search-terms.ts";

test("accepts only exact student and staff university email domains", () => {
  assert.equal(isUniversityEmail("student@siswa.um.edu.my"), true);
  assert.equal(isUniversityEmail("STAFF@UM.EDU.MY"), true);
  assert.equal(isUniversityEmail("student@alumni.um.edu.my"), false);
  assert.equal(isUniversityEmail("student@notum.edu.my"), false);
  assert.equal(isUniversityEmail("student@um.edu.my.attacker.test"), false);
  assert.equal(isUniversityEmail("student@@um.edu.my"), false);
});

test("validates university email and signup password confirmation", () => {
  assert.equal(
    signInSchema.safeParse({
      email: "student@siswa.um.edu.my",
      password: "password",
      next: "",
    }).success,
    true,
  );
  assert.equal(
    signInSchema.safeParse({
      email: "student@gmail.com",
      password: "password",
      next: "",
    }).success,
    false,
  );
  assert.equal(
    signUpSchema.safeParse({
      fullName: "Student User",
      email: "student@siswa.um.edu.my",
      password: "password123",
      confirmPassword: "different",
      next: "",
    }).success,
    false,
  );
});

test("keeps redirects local and falls back for external or malformed targets", () => {
  assert.equal(safeRedirectPath("/bookings?day=1"), "/bookings?day=1");
  assert.equal(safeRedirectPath("https://attacker.test"), "/account");
  assert.equal(safeRedirectPath("//attacker.test"), "/account");
  assert.equal(safeRedirectPath("/\\attacker.test"), "/account");
  assert.equal(safeRedirectPath(undefined), "/account");
});

test("tokenizes mixed-language room search terms without losing unique terms", () => {
  assert.deepEqual(tokenizeRoomQuery("  Makmal  Micro Makmal "), [
    "Makmal",
    "Micro",
  ]);
});

test("combines room matches across Malay and English name fields", () => {
  const microLab = {
    code: "MM1",
    name: "Makmal Mikro 1 (MM1)",
    name_ms: "Makmal Mikro 1 (MM1)",
    name_en: "Micro Lab 1 (MM1)",
    block: "Blok A",
    room_type: "Lab",
    capacity: null,
    facilities: [],
    floor: null,
  };
  const otherLab = { ...microLab, code: "LAB-AI", name_en: "AI Research Lab" };

  assert.deepEqual(
    intersectRoomMatches([[microLab, otherLab], [microLab]]).map(
      (room) => room.code,
    ),
    ["MM1"],
  );
});
