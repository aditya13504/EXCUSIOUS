"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const TemplateEditor_1 = __importDefault(require("../components/TemplateEditor"));
function TemplatesPage() {
    return (<div>
      <h2 className="text-2xl font-bold text-primary mb-4">Templates</h2>
      <TemplateEditor_1.default />
    </div>);
}
exports.default = TemplatesPage;
