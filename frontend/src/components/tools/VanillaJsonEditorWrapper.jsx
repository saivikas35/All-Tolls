"use client";

import React, { useEffect, useRef } from "react";

/**
 * Client-only React 18 wrapper around josdejong's vanilla-jsoneditor (ISC).
 * Dynamically imports vanilla-jsoneditor/standalone.js to stay SSR-safe in Next.js 16.
 */
export default function VanillaJsonEditorWrapper({
  content,
  onChange,
  mode = "tree",
  validator = undefined,
}) {
  const containerRef = useRef(null);
  const editorRef = useRef(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    let mounted = true;
    let instance = null;

    async function mountEditor() {
      if (!containerRef.current) return;
      const mod = await import("vanilla-jsoneditor/standalone.js");
      if (!mounted || !containerRef.current) return;

      const { createJSONEditor, jmespathQueryLanguage, jsonpathQueryLanguage, jsonQueryLanguage } = mod;
      instance = createJSONEditor({
        target: containerRef.current,
        props: {
          content,
          mode,
          validator,
          queryLanguages: [jsonQueryLanguage, jmespathQueryLanguage, jsonpathQueryLanguage].filter(Boolean),
          onChange: (updatedContent) => {
            onChangeRef.current?.(updatedContent);
          },
        },
      });
      editorRef.current = instance;
    }

    mountEditor();

    return () => {
      mounted = false;
      if (instance && typeof instance.destroy === "function") {
        instance.destroy().catch(() => {});
      }
      editorRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (editorRef.current && typeof editorRef.current.updateProps === "function") {
      editorRef.current.updateProps({ content, mode, validator });
    }
  }, [content, mode, validator]);

  return <div ref={containerRef} className="w-full h-[600px]" />;
}
