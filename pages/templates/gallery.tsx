// pages/templates/gallery.tsx
import React from 'react';
import TemplateGallery from '../../components/TemplateGallery';

export default function TemplatesGalleryPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Templates Gallery</h1>
      <TemplateGallery onSelect={(html) => alert('To use a template, open Compose and paste it into context (or use the gallery there).')} />
    </div>
  );
}