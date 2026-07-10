import { test, describe } from "node:test";
import assert from "node:assert";
import { parseCsvBuffer } from "../csvParser";

describe("CSV Parser Service", () => {
  test("successfully parses valid CSV buffer", () => {
    const csvContent = "name,email,phone\nJohn Doe,john@example.com,1234567890\nJane Doe,jane@example.com,0987654321";
    const buffer = Buffer.from(csvContent, "utf-8");

    const result = parseCsvBuffer(buffer);

    assert.deepEqual(result.headers, ["name", "email", "phone"]);
    assert.strictEqual(result.records.length, 2);
    assert.strictEqual(result.records[0].name, "John Doe");
    assert.strictEqual(result.records[1].email, "jane@example.com");
  });

  test("throws error for empty CSV file", () => {
    const buffer = Buffer.from("", "utf-8");

    assert.throws(() => {
      parseCsvBuffer(buffer);
    }, /CSV file is empty/);
  });

  test("throws error for file with no records", () => {
    const buffer = Buffer.from("   \n\n  ", "utf-8");

    assert.throws(() => {
      parseCsvBuffer(buffer);
    }, /CSV file is empty/);
  });

  test("parses properly quoted fields with delimiters inside quotes", () => {
    const csvContent = 'name,notes\nJohn Doe,"Hello, this is a remark"\n"Patel, Rajesh","Interested, follow up tomorrow"';
    const buffer = Buffer.from(csvContent, "utf-8");

    const result = parseCsvBuffer(buffer);

    assert.strictEqual(result.records[0].name, "John Doe");
    assert.strictEqual(result.records[0].notes, "Hello, this is a remark");
    assert.strictEqual(result.records[1].name, "Patel, Rajesh");
    assert.strictEqual(result.records[1].notes, "Interested, follow up tomorrow");
  });
});
