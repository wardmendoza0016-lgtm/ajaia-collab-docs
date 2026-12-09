import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { clean, textToHtml } from "./import";

describe("textToHtml", () => {
  it("splits blank-line separated text into paragraphs", () => {
    assert.equal(textToHtml("One\n\nTwo"), "<p>One</p><p>Two</p>");
  });
  it("keeps single newlines as line breaks", () => {
    assert.equal(textToHtml("a\nb"), "<p>a<br>b</p>");
  });
  it("escapes HTML in plain text uploads", () => {
    assert.equal(
      textToHtml("<script>alert(1)</script>"),
      "<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>"
    );
  });
});

describe("clean", () => {
  it("strips scripts, event handlers and images", () => {
    const out = clean('<p onclick="x()">Hi</p><script>alert(1)</script><img src="x">');
    assert.equal(out, "<p>Hi</p>");
  });
  it("keeps formatting the editor supports", () => {
    const html = "<h1>T</h1><p><strong>b</strong> <em>i</em></p><ul><li>x</li></ul>";
    assert.equal(clean(html), html);
  });
});