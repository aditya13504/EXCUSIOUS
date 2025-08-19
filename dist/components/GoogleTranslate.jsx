"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importStar(require("react"));
const script_1 = __importDefault(require("next/script"));
function GoogleTranslate({ enabled, position = 'header-right', hidden = false, elementId = 'google_translate_element' }) {
    const [show, setShow] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        setShow(Boolean(enabled));
    }, [enabled]);
    // Define the callback for Google's script to call
    (0, react_1.useEffect)(() => {
        if (!show)
            return;
        window.googleTranslateElementInit = () => {
            try {
                if (window.__gt_loaded__)
                    return; // avoid duplicate init
                // eslint-disable-next-line no-new
                new window.google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, elementId);
                window.__gt_loaded__ = true;
            }
            catch { }
        };
        // If script already loaded and google is present, init immediately
        if (window.google?.translate && !window.__gt_loaded__) {
            try {
                window.googleTranslateElementInit?.();
            }
            catch { }
        }
    }, [show]);
    if (!show)
        return null;
    const container = (<div id={elementId} className="min-w-[180px]" style={hidden ? { display: 'none' } : undefined}/>);
    return (<>
      {/* Google Translate script */}
      <script_1.default id="gt-element" strategy="afterInteractive" src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit" onLoad={() => {
            try {
                window.googleTranslateElementInit?.();
            }
            catch { }
        }}/>
      {position === 'inline' ? (container) : (<div className="w-full bg-transparent">
          <div className="max-w-5xl mx-auto px-6 pt-2 flex justify-end">
            {container}
          </div>
        </div>)}
    </>);
}
exports.default = GoogleTranslate;
