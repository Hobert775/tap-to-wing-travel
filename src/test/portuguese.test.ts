import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { translate } from "@/lib/i18n";
import { pickLang } from "@/lib/i18n/lang";
import { contactEnquirySchema, passengerSchema, signUpSchema } from "@/lib/schemas";

describe("Portuguese", () => {
  it("is shown to a Portuguese browser, unless the traveller chose English", () => {
    expect(pickLang(undefined, "pt-PT,pt;q=0.9,en;q=0.8")).toBe("pt");
    expect(pickLang(undefined, "en-GB,en;q=0.9")).toBe("en");
    expect(pickLang("en", "pt-PT")).toBe("en");
    expect(pickLang("pt", "en-GB")).toBe("pt");
  });

  it("covers what can go wrong while creating an account or giving passenger details", () => {
    const empty = { firstName: "", lastName: "", email: "no", phone: "x" };
    const messages = [
      ...(passengerSchema.safeParse(empty).error?.issues ?? []),
      ...(signUpSchema.safeParse({ email: "no", password: "1" }).error?.issues ?? []),
      ...(contactEnquirySchema.safeParse({
        name: "",
        email: "no",
        reference: "bad",
        subject: "",
        message: "",
      }).error?.issues ?? []),
    ].map((issue) => issue.message);

    expect(messages.length).toBeGreaterThan(4);
    expect(messages.filter((message) => translate("pt", message) === message)).toEqual([]);
  });

  it("covers every reason the database can give for refusing a booking", () => {
    const folder = "drizzle/migrations";
    const messages = readdirSync(folder)
      .filter((file) => file.endsWith(".sql"))
      .flatMap((file) => [
        ...readFileSync(`${folder}/${file}`, "utf8").matchAll(/RAISE EXCEPTION '((?:[^']|'')+)'/g),
      ])
      .map((match) => (match[1] ?? "").replaceAll("''", "'"))
      // Only staff ever see these two.
      .filter((message) => !/admin|staff/i.test(message));

    expect(messages.length).toBeGreaterThan(5);
    expect(messages.filter((message) => translate("pt", message) === message)).toEqual([]);
  });
});
