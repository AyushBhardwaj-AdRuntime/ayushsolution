import assert from "node:assert/strict";
import { test } from "node:test";
import { featuredWork, cases } from "../src/studio/projects.js";
import { getService, selectedService, services } from "../src/studio/services.js";
import { enquiryErrors, sendEnquiry } from "../src/studio/enquiry-model.js";
import { indexablePaths, metadataFor } from "../src/studio/metadata.js";
import contactHandler from "../api/contact.js";

test("catalogue has six unique, linked service records and only supported proof", () => {
  assert.equal(services.length, 6);
  assert.equal(new Set(services.map(service => service.slug)).size, 6);
  const proof = Object.fromEntries(cases.map(project => [project.slug, project.service]));
  services.forEach((service, index) => {
    assert.equal(service.number, `0${index + 1}`);
    assert.equal(service.path, `/services/${service.slug}`);
    assert.equal(service.ctaPath, `/engage?service=${service.slug}`);
    assert.equal(selectedService(new URL(service.ctaPath, "https://example.test").search), service.slug);
    assert.equal(service.diagram.length, 3);
    assert.equal(service.faq.length, 2);
    assert.equal(new Set(service.related).size, 2);
    assert.ok(service.related.every(slug => slug !== service.slug && getService(slug)));
    assert.equal(service.proof ? proof[service.proof] : undefined, service.proof ? service.slug : undefined);
    assert.ok(indexablePaths.includes(service.path));
  });
  assert.deepEqual(featuredWork.map(project => project.slug), ["linealedge", "mockhire", "Banking_Ledger"]);
  assert.equal(metadataFor("/services/unknown").robots, "noindex, follow");
  assert.equal(getService("unknown"), undefined);
});

test("valid, invalid, and legacy enquiry links resolve predictably", () => {
  assert.equal(selectedService("?service=billing"), "billing");
  assert.equal(selectedService("?service=restaurant-tools"), "restaurant-tools");
  assert.equal(selectedService("?service=missing&option=startup-stack"), "");
  assert.equal(selectedService("?option=figma-react"), "websites");
  assert.equal(selectedService("?service=startup-stack"), "websites");
  assert.equal(selectedService("?option=bug-fixes"), "visibility");
  assert.equal(selectedService("", "#custom-systems"), "web-apps");
  assert.equal(selectedService("?option=deployment", "#what"), "");
});

const draft = { name: "Example Owner", email: "example@example.com", phone: "", summary: "A mobile menu and booking request workflow.", projectTitle: "Restaurant websites & tools" };

test("form validates personal email, required fields, and input limits", () => {
  assert.deepEqual(enquiryErrors(draft), {});
  assert.deepEqual(Object.keys(enquiryErrors({ name: " ", email: "bad@", phone: "", summary: "short" })), ["name", "email", "summary"]);
  assert.ok(enquiryErrors({ ...draft, summary: "x".repeat(1201) }).summary);
});

test("enquiry requires a confirmed response and distinguishes a mock response", async (context) => {
  const responses = [
    new Response(JSON.stringify({ error: "unavailable" }), { status: 503 }),
    new Response("<html></html>", { status: 200 }),
    Response.json({ success: false }),
    Response.json({ success: true, simulated: true }),
    Response.json({ success: true }),
  ];
  const request = context.mock.method(globalThis, "fetch", async (path, options) => {
    assert.equal(path, "/api/contact");
    assert.equal(options.method, "POST");
    assert.deepEqual(JSON.parse(options.body), draft);
    return responses.shift();
  });
  await assert.rejects(sendEnquiry(draft));
  await assert.rejects(sendEnquiry(draft));
  await assert.rejects(sendEnquiry(draft));
  assert.equal(await sendEnquiry(draft), "simulated");
  assert.equal(await sendEnquiry(draft), "sent");
  assert.equal(request.mock.callCount(), 5);
});

test("contact endpoint rejects malformed shapes without attempting delivery", async () => {
  for (const body of [undefined, [], { ...draft, name: 42 }, { ...draft, email: "invalid" }, { ...draft, projectTitle: "Title\nHeader" }]) {
    let status;
    await contactHandler({ method: "POST", body }, {
      status(code) { status = code; return this; },
      json() {},
    });
    assert.equal(status, 400);
  }
});
