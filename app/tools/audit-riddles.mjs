import { writeFileSync } from "node:fs";
import { EXISTING_RIDDLES } from "../src/shared/riddles/existing.ts";
import { NEW_RIDDLES_A } from "../src/shared/riddles/new-a.ts";
import { NEW_RIDDLES_B } from "../src/shared/riddles/new-b.ts";
import { NEW_RIDDLES_C } from "../src/shared/riddles/new-c.ts";

const rows = [];
const replaced = new Set([33, 46, 48, 95, 101, 113, 120, 132, 136, 139, 142, 145, 151, 155, 157, 161, 166, 176, 185, 188, 196, 199, 205, 213, 218, 219, 221, 222]);

function add(source, seeds) {
  seeds.forEach((seed, index) => {
    const position = index + 1;
    rows.push({
      source,
      index: position,
      category: seed[4],
      question: seed[0],
      answer: seed[1],
      review:
        source === "existing"
          ? replaced.has(position)
            ? "original-replacement"
            : "public-domain-candidate"
          : "original",
    });
  });
}

add("existing", EXISTING_RIDDLES);
add("new-a", NEW_RIDDLES_A);
add("new-b", NEW_RIDDLES_B);
add("new-c", NEW_RIDDLES_C);

const escape = (value) => `"${String(value).replaceAll('"', '""')}"`;
const header = ["source", "index", "category", "question", "answer", "review"];
const lines = [
  header.join(","),
  ...rows.map((row) => header.map((key) => escape(row[key])).join(",")),
];

writeFileSync("riddles-audit.csv", `${lines.join("\n")}\n`);

const counts = rows.reduce((acc, row) => {
  acc[row.source] = (acc[row.source] ?? 0) + 1;
  return acc;
}, {});

console.log(`Wrote riddles-audit.csv with ${rows.length} rows`);
console.log(JSON.stringify(counts, null, 2));
