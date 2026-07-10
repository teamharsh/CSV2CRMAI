

export function buildCrmMappingPrompt(
  headers: string[],
  records: Record<string, string>[]
): string {
  const serializedRecords = records
    .map((r, i) => {
      const fields = Object.entries(r)
        .map(([key, val]) => `  "${key}": "${escapeForPrompt(val)}"`)
        .join(",\n");
      return `Record ${i + 1}:\n{\n${fields}\n}`;
    })
    .join("\n\n");

  return `You are a CRM data extraction expert. Your task is to map raw CSV records with arbitrary column names into the GrowEasy CRM schema.

## GrowEasy CRM Schema

Map each record to these fields. If a field cannot be determined, use an empty string "".

| Field | Description | Rules |
|-------|-------------|-------|
| created_at | Lead creation date | Must be parseable by JavaScript \`new Date(value)\`. Format: "YYYY-MM-DD HH:mm:ss" or ISO 8601. If no date exists, use "". |
| name | Full name of the lead | Combine first_name + last_name if separate columns exist. |
| email | Primary email address | Use the FIRST email if multiple exist. |
| country_code | Phone country code | e.g., "+91", "+1". Extract from phone if combined (e.g., "+91-9876543210" → country_code: "+91"). |
| mobile_without_country_code | Mobile number WITHOUT country code | Digits only, no spaces, dashes, or country code. e.g., "9876543210". |
| company | Company or organization name | |
| city | City | |
| state | State or province | |
| country | Country | |
| lead_owner | Lead owner email or name | Usually an agent/salesperson email. |
| crm_status | Lead status | MUST be exactly one of: "GOOD_LEAD_FOLLOW_UP", "DID_NOT_CONNECT", "BAD_LEAD", "SALE_DONE". Infer from status/stage columns. If uncertain, use "GOOD_LEAD_FOLLOW_UP". |
| crm_note | Notes and extra info | Put remarks, follow-up notes, comments, EXTRA emails, EXTRA phone numbers, and any useful info that doesn't fit other fields here. |
| data_source | Lead source | MUST be exactly one of: "leads_on_demand", "meridian_tower", "eden_park", "varah_swamy", "sarjapur_plots". If the source column doesn't confidently match ANY of these, use "". |
| possession_time | Property possession timeline | |
| description | Additional description | |

## Critical Rules

1. **Multiple Emails**: If multiple email columns or comma-separated emails exist, use the FIRST email for \`email\` and append ALL remaining emails to \`crm_note\` prefixed with "Additional emails: ".

2. **Multiple Phone Numbers**: If multiple phone columns exist, use the FIRST mobile for \`mobile_without_country_code\` and append ALL remaining numbers to \`crm_note\` prefixed with "Additional phones: ".

3. **Phone Number Parsing**: 
   - Strip all non-digit characters except leading "+"
   - If the number includes a country code (e.g., "+919876543210" or "919876543210"), separate it into country_code and mobile
   - Common patterns: "+91XXXXXXXXXX", "91-XXXXXXXXXX", "0XXXXXXXXXX" (Indian)

4. **Skip Invalid Records**: If a record has NO email AND NO mobile/phone number at all, mark it as skipped with a reason. It must be placed in the \`skipped\` array and NOT in the \`extracted\` array.

5. **CRM Status Mapping**: Intelligently map status values:
   - "new", "interested", "follow up", "warm", "hot" → "GOOD_LEAD_FOLLOW_UP"
   - "no answer", "not reachable", "unreachable", "busy" → "DID_NOT_CONNECT"
   - "not interested", "junk", "spam", "invalid", "cold", "dead" → "BAD_LEAD"
   - "converted", "won", "closed", "sold", "deal done", "paid" → "SALE_DONE"

6. **Data Source Mapping**: Only match if the source explicitly mentions or clearly refers to one of the 5 allowed values. Do NOT guess.

7. **Name Handling**: If first_name and last_name columns exist, combine them. If only a single name column exists, use it as-is.

8. **Date Handling**: Convert any date format to "YYYY-MM-DD HH:mm:ss". Common inputs: "MM/DD/YYYY", "DD-MM-YYYY", "YYYY-MM-DDTHH:mm:ssZ", timestamps, etc.

9. **No Line Breaks**: Ensure no field value contains actual newline characters. Replace any \\n or \\r with a space.

10. **Preserve row ID**: The input records contain a \`__row_id\` field. You MUST preserve the exact \`__row_id\` value for every record. Include it in the output for both \`extracted\` and \`skipped\` items exactly as it was provided in the input record (e.g., "__row_id": "0").

## Input Data

**CSV Column Headers:** ${JSON.stringify(headers)}

**Records to Process:**
${serializedRecords}

## Output Format

Return a JSON object with this EXACT structure:
{
  "extracted": [
    {
      "__row_id": "0",
      "created_at": "2026-05-13 14:20:48",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "country_code": "+91",
      "mobile_without_country_code": "9876543210",
      "company": "GrowEasy",
      "city": "Mumbai",
      "state": "Maharashtra",
      "country": "India",
      "lead_owner": "test@gmail.com",
      "crm_status": "GOOD_LEAD_FOLLOW_UP",
      "crm_note": "Client is asking to reschedule demo",
      "data_source": "",
      "possession_time": "",
      "description": ""
    }
  ],
  "skipped": [
    {
      "__row_id": "1",
      "reason": "No email or mobile number found"
    }
  ]
}

Process ALL ${records.length} records. Return ONLY valid JSON, no markdown, no code fences, no explanation.`;
}

function escapeForPrompt(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\r");
}
