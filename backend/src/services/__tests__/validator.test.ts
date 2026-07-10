import { test, describe } from "node:test";
import assert from "node:assert";
import { validateRecords } from "../validator";
import { CrmRecord } from "../../types/crm";

describe("CRM Records Validator", () => {
  const originalRecords = [
    { Name: "John Doe", Email: "john@example.com", Phone: "9876543210" },
    { Name: "No Info Person", Email: "", Phone: "" },
    { Name: "Jane Smith", Email: "jane@example.com", Phone: "9876543211" }
  ];

  test("filters records missing both email and phone", () => {
    const aiOutput: CrmRecord[] = [
      {
        __row_id: "0",
        created_at: "2026-05-13 14:20:48",
        name: "John Doe",
        email: "john@example.com",
        country_code: "+91",
        mobile_without_country_code: "9876543210",
        company: "GrowEasy",
        city: "Mumbai",
        state: "Maharashtra",
        country: "India",
        lead_owner: "test@gmail.com",
        crm_status: "GOOD_LEAD_FOLLOW_UP",
        crm_note: "Remark text",
        data_source: "leads_on_demand",
        possession_time: "",
        description: "",
      },
      {
        __row_id: "1",
        created_at: "",
        name: "No Info Person",
        email: "",
        country_code: "",
        mobile_without_country_code: "",
        company: "",
        city: "",
        state: "",
        country: "",
        lead_owner: "",
        crm_status: "GOOD_LEAD_FOLLOW_UP",
        crm_note: "No contact info here",
        data_source: "",
        possession_time: "",
        description: "",
      }
    ];

    // Pass only the first 2 original records matching the inputs
    const { validRecords, allSkipped } = validateRecords(
      aiOutput,
      [],
      originalRecords.slice(0, 2)
    );

    assert.strictEqual(validRecords.length, 1);
    assert.strictEqual(validRecords[0].name, "John Doe");
    assert.strictEqual(allSkipped.length, 1);
    assert.strictEqual(allSkipped[0].original.Name, "No Info Person");
    assert.strictEqual(allSkipped[0].reason, "No email or mobile number found");
  });

  test("sanitizes invalid crm_status and data_source values", () => {
    const aiOutput: CrmRecord[] = [
      {
        __row_id: "0",
        created_at: "2026-05-13 14:20:48",
        name: "John Doe",
        email: "john@example.com",
        country_code: "+91",
        mobile_without_country_code: "9876543210",
        company: "GrowEasy",
        city: "Mumbai",
        state: "Maharashtra",
        country: "India",
        lead_owner: "test@gmail.com",
        crm_status: "INVALID_STATUS_VALUE" as any, // Cast to test validation
        crm_note: "",
        data_source: "INVALID_SOURCE_VALUE" as any, // Cast to test validation
        possession_time: "",
        description: "",
      }
    ];

    const { validRecords } = validateRecords(aiOutput, [], originalRecords.slice(0, 1));

    assert.strictEqual(validRecords.length, 1);
    // Should fallback crm_status
    assert.strictEqual(validRecords[0].crm_status, "GOOD_LEAD_FOLLOW_UP");
    // Should clear data_source
    assert.strictEqual(validRecords[0].data_source, "");
  });

  test("sanitizes invalid dates", () => {
    const aiOutput: CrmRecord[] = [
      {
        __row_id: "0",
        created_at: "not-a-date",
        name: "John Doe",
        email: "john@example.com",
        country_code: "",
        mobile_without_country_code: "9876543210",
        company: "",
        city: "",
        state: "",
        country: "",
        lead_owner: "",
        crm_status: "GOOD_LEAD_FOLLOW_UP",
        crm_note: "",
        data_source: "",
        possession_time: "",
        description: "",
      }
    ];

    const { validRecords } = validateRecords(aiOutput, [], originalRecords.slice(0, 1));

    assert.strictEqual(validRecords.length, 1);
    // Should clear invalid date
    assert.strictEqual(validRecords[0].created_at, "");
  });

  test("deduplicates records already skipped by the AI", () => {
    const aiOutput: CrmRecord[] = [
      {
        __row_id: "0",
        created_at: "2026-05-13 14:20:48",
        name: "John Doe",
        email: "john@example.com",
        country_code: "",
        mobile_without_country_code: "9876543210",
        company: "",
        city: "",
        state: "",
        country: "",
        lead_owner: "",
        crm_status: "GOOD_LEAD_FOLLOW_UP",
        crm_note: "",
        data_source: "",
        possession_time: "",
        description: "",
      }
    ];

    // Simulating that AI marked row 1 (No Info Person) as skipped AND we also process it in records
    const aiSkipped = [
      {
        __row_id: "1",
        reason: "No contact details"
      }
    ];

    const recordsWithInvalid = [
      ...aiOutput,
      {
        __row_id: "1",
        created_at: "",
        name: "No Info Person",
        email: "",
        country_code: "",
        mobile_without_country_code: "",
        company: "",
        city: "",
        state: "",
        country: "",
        lead_owner: "",
        crm_status: "" as const,
        crm_note: "",
        data_source: "" as const,
        possession_time: "",
        description: "",
      }
    ];

    const { validRecords, allSkipped } = validateRecords(
      recordsWithInvalid,
      aiSkipped,
      originalRecords.slice(0, 2)
    );

    assert.strictEqual(validRecords.length, 1);
    // Skipped should have length 1, not duplicate 2 entries for row 1
    assert.strictEqual(allSkipped.length, 1);
    assert.strictEqual(allSkipped[0].original.Name, "No Info Person");
    assert.strictEqual(allSkipped[0].reason, "No contact details");
  });
});
