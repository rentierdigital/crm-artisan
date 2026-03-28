import { describe, it, expect } from "vitest";
import { validateEmail, isRequiredFieldPresent } from "@/lib/validation";

describe("validateEmail", () => {
  it("returns true for empty string (email is optional)", () => {
    expect(validateEmail("")).toBe(true);
  });

  it("returns true for a standard email", () => {
    expect(validateEmail("user@example.com")).toBe(true);
  });

  it("returns true for email with subdomain", () => {
    expect(validateEmail("user@mail.example.co.uk")).toBe(true);
  });

  it("returns false for missing @", () => {
    expect(validateEmail("userexample.com")).toBe(false);
  });

  it("returns false for missing domain", () => {
    expect(validateEmail("user@")).toBe(false);
  });

  it("returns false for missing local part", () => {
    expect(validateEmail("@example.com")).toBe(false);
  });

  it("returns false for spaces in email", () => {
    expect(validateEmail("user @example.com")).toBe(false);
  });

  it("returns false for missing TLD", () => {
    expect(validateEmail("user@example")).toBe(false);
  });

  it("returns true for email with dots in local part", () => {
    expect(validateEmail("first.last@example.com")).toBe(true);
  });

  it("returns true for email with plus sign", () => {
    expect(validateEmail("user+tag@example.com")).toBe(true);
  });
});

describe("isRequiredFieldPresent", () => {
  it("returns false for empty string", () => {
    expect(isRequiredFieldPresent("")).toBe(false);
  });

  it("returns false for whitespace-only string", () => {
    expect(isRequiredFieldPresent("   ")).toBe(false);
  });

  it("returns false for tab-only string", () => {
    expect(isRequiredFieldPresent("\t")).toBe(false);
  });

  it("returns true for a regular string", () => {
    expect(isRequiredFieldPresent("Jean Dupont")).toBe(true);
  });

  it("returns true for string with leading/trailing spaces", () => {
    expect(isRequiredFieldPresent("  Alice  ")).toBe(true);
  });

  it("returns true for single character", () => {
    expect(isRequiredFieldPresent("A")).toBe(true);
  });
});
