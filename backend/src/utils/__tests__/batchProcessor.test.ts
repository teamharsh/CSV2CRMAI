import { test, describe } from "node:test";
import assert from "node:assert";
import { processBatches } from "../batchProcessor";

describe("Batch Processor Utility", () => {
  const headers = ["name", "email"];
  const records = [
    { name: "John 1", email: "j1@example.com" },
    { name: "John 2", email: "j2@example.com" },
    { name: "John 3", email: "j3@example.com" },
    { name: "John 4", email: "j4@example.com" },
    { name: "John 5", email: "j5@example.com" }
  ];

  test("processes records in correct batch chunks and invokes callback", async () => {
    const batchesCalled: number[] = [];
    const processorMock = async (batch: typeof records, headersList: string[], batchIndex: number) => {
      batchesCalled.push(batchIndex);
      return {
        records: batch.map(r => ({ ...r, created_at: "", country_code: "", mobile_without_country_code: "", company: "", city: "", state: "", country: "", lead_owner: "", crm_status: "", crm_note: "", data_source: "", possession_time: "", description: "" })),
        skipped: []
      };
    };

    const progressUpdates: { index: number; total: number }[] = [];
    const onBatchComplete = (batchIndex: number, totalBatches: number) => {
      progressUpdates.push({ index: batchIndex, total: totalBatches });
    };

    const result = await processBatches(
      records,
      headers,
      processorMock as any,
      { batchSize: 2, maxRetries: 1, baseDelayMs: 1 },
      onBatchComplete
    );

    // 5 records with batchSize 2 should make 3 batches: [2, 2, 1]
    assert.deepEqual(batchesCalled, [0, 1, 2]);
    assert.strictEqual(result.records.length, 5);
    assert.strictEqual(result.skipped.length, 0);

    assert.deepEqual(progressUpdates, [
      { index: 0, total: 3 },
      { index: 1, total: 3 },
      { index: 2, total: 3 }
    ]);
  });

  test("implements retry logic on failure up to maxRetries", async () => {
    let attempts = 0;
    const failingProcessor = async () => {
      attempts++;
      throw new Error("Network Error");
    };

    const result = await processBatches(
      [records[0]],
      headers,
      failingProcessor as any,
      { batchSize: 1, maxRetries: 3, baseDelayMs: 1 }
    );

    // Should attempt 3 times and then fallback the record to skipped
    assert.strictEqual(attempts, 3);
    assert.strictEqual(result.records.length, 0);
    assert.strictEqual(result.skipped.length, 1);
    assert.strictEqual(result.skipped[0].original.name, "John 1");
    assert.match(result.skipped[0].reason, /AI extraction failed after/);
  });
});
