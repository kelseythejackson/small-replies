'use client';

import { forwardRef } from 'react';
import { createFileUpload } from './file-upload.js';
import { useEnhancer, useMergedRefs } from '../../react/useEnhancer.js';

/** The children are the text of the drop area. */
export const FileUpload = /* @__PURE__ */ forwardRef(function FileUpload({ upload, onChange, onError, maxSize, parallel, messages, accept, multiple = true, disabled, hint, children, className = '', ...props }, forwardedRef) {
  const [node] = useEnhancer(createFileUpload, { upload, onChange, onError, maxSize, parallel, messages });
  const ref = useMergedRefs(node, forwardedRef);
  return (
    <div ref={ref} className={`reply-file-upload ${className}`} {...props}>
      <label className="reply-file-upload__zone">
        <span><strong>{children}</strong>{hint && <span className="reply-file-upload__hint"><br />{hint}</span>}</span>
        <input type="file" accept={accept} multiple={multiple} disabled={disabled} />
      </label>
      <ul className="reply-file-upload__list" />
    </div>
  );
});
