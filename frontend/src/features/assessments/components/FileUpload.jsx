import React, { useRef, useState } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { Upload, AlertCircle, Loader2, X, FileText, Plus, CheckCircle2 } from 'lucide-react';

const formatSize = bytes => bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(2)} MB` : `${(bytes / 1024).toFixed(0)} KB`;

const FileUpload = ({ onFileUpload, onFilesChange, files = [], setFiles = () => {}, isProcessing = false, uploadStatus = 'idle', progress = null }) => {
    const [dragActive, setDragActive] = useState(false);
    const [error, setError] = useState(null);
    const [uploading, setUploading] = useState(false);
    const inputRef = useRef(null);
    const isBusy = uploading || isProcessing;

    const addFiles = selectedFiles => {
        if (isBusy) return;
        const incomingFiles = Array.from(selectedFiles);
        if (incomingFiles.some(file => !file.name.toLowerCase().endsWith('.pdf'))) {
            setError('Only PDF files are allowed.');
            return;
        }
        const updatedFiles = [...files];
        for (const file of incomingFiles) {
            if (!updatedFiles.some(existing => existing.name === file.name && existing.size === file.size && existing.lastModified === file.lastModified)) updatedFiles.push(file);
        }
        setFiles(updatedFiles);
        setError(null);
        onFilesChange?.(updatedFiles);
    };

    const handleChange = event => {
        try { addFiles(event.target.files || []); }
        catch (selectionError) { setError(selectionError?.message || 'Those files could not be added. Please try again.'); }
        finally { event.target.value = ''; }
    };
    const handleDrag = event => {
        event.preventDefault();
        event.stopPropagation();
        if (isBusy) return;
        setDragActive(event.type === 'dragenter' || event.type === 'dragover');
    };
    const handleDrop = event => {
        event.preventDefault();
        event.stopPropagation();
        setDragActive(false);
        try { addFiles(event.dataTransfer.files || []); }
        catch (selectionError) { setError(selectionError?.message || 'Those files could not be added. Please try again.'); }
    };
    const removeFile = index => {
        const updatedFiles = files.filter((_, fileIndex) => fileIndex !== index);
        setFiles(updatedFiles);
        setError(null);
        onFilesChange?.(updatedFiles);
    };
    const handleUpload = async () => {
        if (!files.length || isBusy) return;
        setUploading(true);
        setError(null);
        try { await onFileUpload(files); }
        catch { setError('Upload failed. Please try again.'); }
        finally { setUploading(false); }
    };

    const status = uploadStatus === 'uploading'
        ? { title: 'Uploading your PDF batch', detail: `Sending ${files.length} PDF${files.length === 1 ? '' : 's'} for processing.` }
        : uploadStatus === 'indexing'
            ? { title: 'Indexing your learning material', detail: 'Extracting document content and adding it to the assessment collection.' }
            : uploadStatus === 'ready'
                ? { title: 'Documents ready', detail: `${files.length} PDF${files.length === 1 ? '' : 's'} indexed and ready for assessment generation.` }
                : uploadStatus === 'failed'
                    ? { title: 'Document processing failed', detail: 'Review the selected batch and try processing it again.' }
                    : null;
    const progressStages = {
        reading_pages: 'Reading PDF pages',
        splitting_documents: 'Preparing document chunks',
        indexing_chunks: 'Indexing chunks into the assessment collection',
        finishing: 'Finishing vector indexing',
        completed: 'Indexing complete',
    };
    const pagePercentage = Number.isFinite(progress?.percentage) ? Math.max(0, Math.min(100, progress.percentage)) : null;

    return <div className="pdf-upload">
        <input ref={inputRef} type="file" accept=".pdf,application/pdf" multiple onChange={handleChange} onClick={event => event.stopPropagation()} disabled={isBusy} className="sr-only" tabIndex={-1}/>
        <div
            role="button" tabIndex={isBusy ? -1 : 0} aria-label="Choose PDF files to upload" aria-disabled={isBusy}
            onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
            onClick={() => !isBusy && inputRef.current?.click()}
            onKeyDown={event => { if (!isBusy && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); inputRef.current?.click(); } }}
            className={`pdf-dropzone${dragActive ? ' is-dragging' : ''}${isBusy ? ' is-busy' : ''}`}
        >
            <span className="pdf-drop-icon"><Upload size={22}/></span>
            <strong>{dragActive ? 'Drop PDFs to add them to your batch' : 'Drop your learning materials here'}</strong>
            <span>or <span className="pdf-browse-link">browse files</span></span>
            <small>PDF files only · Select or add multiple PDFs before processing</small>
        </div>

        {files.length > 0 && <div className="pdf-batch-header"><strong>{files.length} PDF{files.length === 1 ? '' : 's'} in this batch</strong><span>All selected files are processed together.</span></div>}
        <AnimatePresence initial={false}>
            {files.map((file, index) => <Motion.div key={`${file.name}-${file.size}-${file.lastModified}`} className="pdf-file-card" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 8 }} transition={{ duration: 0.16 }}>
                <span className="pdf-file-icon"><FileText size={19}/></span>
                <div className="pdf-file-copy"><strong title={file.name}>{file.name}</strong><span>{formatSize(file.size)}</span></div>
                <button type="button" onClick={() => removeFile(index)} disabled={isBusy} aria-label={`Remove ${file.name}`} className="pdf-remove-button"><X size={16}/></button>
            </Motion.div>)}
        </AnimatePresence>

        {files.length > 0 && <div className="pdf-upload-actions">
            <button type="button" className="pdf-add-button" onClick={() => inputRef.current?.click()} disabled={isBusy}><Plus size={16}/> Add PDFs</button>
            <button type="button" className="pdf-process-button" onClick={handleUpload} disabled={isBusy || uploadStatus === 'ready'}>
                {isBusy ? <Loader2 size={16} className="animate-spin"/> : uploadStatus === 'ready' ? <CheckCircle2 size={16}/> : <Upload size={16}/>}
                {isBusy ? 'Processing batch…' : uploadStatus === 'ready' ? 'Batch processed' : `Process ${files.length} PDF${files.length === 1 ? '' : 's'}`}
            </button>
        </div>}
        {isBusy && <p className="pdf-lock-note">This batch is being processed. Additional PDFs can’t be added until processing finishes; select all intended PDFs before you start.</p>}
        {status && <div className={`pdf-processing-state status-${uploadStatus}`} role="status" aria-live="polite">
            {isBusy ? <span className="pdf-indeterminate" aria-hidden="true"/> : uploadStatus === 'ready' ? <CheckCircle2 size={18}/> : <AlertCircle size={18}/>}
            <div className="pdf-processing-content"><strong className="pdf-processing-title">{status.title}</strong><span className="pdf-processing-description">{status.detail}</span>
                {isBusy && progress && <>
                    <span className="pdf-progress-stage">{progressStages[progress.stage] || 'Preparing your learning material'}{progress.current_file ? ` · ${progress.current_file}` : ''}</span>
                    {Number.isFinite(progress.total_pages) && progress.total_pages > 0 && Number.isFinite(progress.pages_processed) && <>
                        <div className="pdf-page-progress-label"><span>PDF page extraction</span><strong><span>{progress.pages_processed} / {progress.total_pages} pages</span>{pagePercentage !== null && <b>{pagePercentage}%</b>}</strong></div>
                        {pagePercentage !== null && <div className="pdf-page-progress" role="progressbar" aria-label="PDF page extraction progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pagePercentage}><span style={{ width: `${pagePercentage}%` }}/></div>}
                    </>}
                    {progress.stage === 'indexing_chunks' && Number.isFinite(progress.total_chunks) && <span className="pdf-progress-detail">Preparing {progress.total_chunks} chunks for vector indexing.</span>}
                </>}
                {uploadStatus === 'ready' && Number.isFinite(progress?.pages_processed) && Number.isFinite(progress?.indexed_chunks) && <span className="pdf-progress-detail">Processed {progress.pages_processed} pages and indexed {progress.indexed_chunks} chunks.</span>}
            </div>
        </div>}
        {error && <p className="pdf-upload-error" role="alert"><AlertCircle size={15}/>{error}</p>}
    </div>;
};

export default FileUpload;

