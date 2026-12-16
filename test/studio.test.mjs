import assert from "node:assert/strict";
import { test } from "node:test";
import { featuredWork, cases } from "../src/studio/projects.js";
import { getService, selectedService, services } from "../src/studio/services.js";
import { enquiryErrors, sendEnquiry } from "../src/studio/enquiry-model.js";
import { indexablePaths, metadataFor } from "../src/studio/metadata.js";
import contactHandler from "../api/contact.js";
import { whatsappUrl } from "../src/studio/contact.js";

test("catalogue links eight unique services, including both business solutions", () => {
  assert.equal(services.length, 8);
  assert.equal(new Set(services.map(service => service.slug)).size, services.length);
  assert.deepEqual(services.filter(service => service.group === "business").map(service => service.slug), ["business-operations", "growth-marketing"]);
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

test("WhatsApp opens a chat using the international number", () => {
  const url = new URL(whatsappUrl);
  assert.equal(url.origin, "https://wa.me");
  assert.equal(url.pathname, "/919798291191");
  assert.equal(url.search, "");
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

test("Japanese service content covers the full catalogue without changing links", async () => {
  const { localService } = await import("../src/studio/services.ja.js");
  for (const service of services) {
    const translated = localService(service, "ja");
    assert.notEqual(translated.title, service.title);
    assert.equal(translated.path, service.path);
    assert.equal(translated.ctaPath, service.ctaPath);
    assert.equal(translated.faq.length, service.faq.length);
    assert.ok(translated.faq.every(({ question, answer }) => question && answer));
    assert.equal(localService(service, "en"), service);
  }
});

test("GitHub repository listing walks beyond page one and excludes private entries", async context => {
  const { listPublicRepositories } = await import("../src/studio/github-repositories.js");
  const request = context.mock.method(globalThis, "fetch", async url => {
    const page = new URL(url).searchParams.get("page");
    if (page === "1") return Response.json(Array.from({ length: 100 }, (_, index) => ({ name: `project-${index}` })));
    assert.equal(page, "2");
    return Response.json([{ name: "last-project", fork: true }, { name: "private-project", private: true }]);
  });
  const repos = await listPublicRepositories();
  assert.equal(repos.length, 101);
  assert.equal(repos.at(-1).slug, "last-project");
  assert.equal(request.mock.callCount(), 2);
});
