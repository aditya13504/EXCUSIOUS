"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// pages/templates/gallery.tsx
const react_1 = __importDefault(require("react"));
const TemplateGallery_1 = __importDefault(require("../../components/TemplateGallery"));
function TemplatesGalleryPage() {
    return (<div>
      <h1 className="text-2xl font-bold mb-4">Templates Gallery</h1>
      <TemplateGallery_1.default onSelect={(html) => alert('To use a template, open Compose and paste it into context (or use the gallery there).')}/>
    </div>);
}
exports.default = TemplatesGalleryPage;
