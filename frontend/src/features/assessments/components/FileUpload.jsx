import React, { useRef, useState } from 'react';
import {
    Upload, AlertCircle, Loader2, X, FileText, Plus
} from 'lucide-react';

const FileUpload = ({ onFileUpload, onFilesChange }) => {
    const [files, setFiles] = useState([]);
    const [dragActive, setDragActive] = useState(false);
    const [error, setError] = useState(null);
    const [uploading, setUploading] = useState(false);

    const inputRef = useRef(null);

    const addFiles = (selectedFiles) => {
        if (uploading) return;

        const incomingFiles = Array.from(selectedFiles);

        const invalidFile = incomingFiles.some(
            file => !file.name.toLowerCase().endsWith('.pdf')
        );

        if (invalidFile) {
            setError('Only PDF files are allowed.');
            return;
        }

        const updatedFiles = [...files];

        for (const file of incomingFiles) {
            const alreadyAdded = updatedFiles.some(existing =>
                existing.name === file.name &&
                existing.size === file.size &&
                existing.lastModified === file.lastModified
            );

            if (!alreadyAdded) {
                updatedFiles.push(file);
            }
        }

        setFiles(updatedFiles);
        setError(null);
        onFilesChange?.(updatedFiles);
    };

    const handleChange = (e) => {
        addFiles(e.target.files);
        e.target.value = '';
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        addFiles(e.dataTransfer.files);
    };

    const removeFile = (index) => {
        const updatedFiles = files.filter((_, i) => i !== index);

        setFiles(updatedFiles);
        setError(null);
        onFilesChange?.(updatedFiles);
    };

    const handleUpload = async () => {
        if (files.length === 0 || uploading) return;

        setUploading(true);
        setError(null);

        try {
            await onFileUpload(files);
        } catch {
            setError('Upload failed. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="w-full space-y-3">
            <input
                ref={inputRef}
                type="file"
                accept=".pdf"
                multiple
                onChange={handleChange}
                disabled={uploading}
                className="hidden"
            />

            <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => !uploading && inputRef.current?.click()}
                className={`
                    flex flex-col items-center justify-center gap-3
                    p-8 rounded-2xl border-2 border-dashed min-h-[140px]
                    cursor-pointer transition-all duration-300
                    ${dragActive
                        ? 'border-violet-500/60 bg-violet-500/10'
                        : 'border-white/10 bg-white/[0.03] hover:border-violet-500/40'
                    }
                `}
            >
                <Upload className="w-9 h-9 text-violet-400" />

                <p className="text-sm font-medium text-white/70">
                    Drag & drop PDFs or click to select
                </p>

                <p className="text-xs text-white/40">
                    Multiple PDF files supported
                </p>
            </div>

            {files.length > 0 && (
                <div className="space-y-2">
                    {files.map((file, index) => (
                        <div
                            key={`${file.name}-${file.size}-${file.lastModified}`}
                            className="flex items-center gap-3 p-3 rounded-xl border border-violet-500/20 bg-violet-500/5"
                        >
                            <FileText className="w-5 h-5 text-violet-400 shrink-0" />

                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-white/80 truncate">
                                    {file.name}
                                </p>

                                <p className="text-xs text-white/40">
                                    {(file.size / 1024 / 1024).toFixed(2)} MB
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => removeFile(index)}
                                disabled={uploading}
                                aria-label={`Remove ${file.name}`}
                                className="text-white/40 hover:text-red-400 disabled:opacity-50"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    ))}

                    <div className="flex flex-wrap gap-2 pt-2">
                        <button
                            type="button"
                            onClick={() => inputRef.current?.click()}
                            disabled={uploading}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 text-white/70 text-sm disabled:opacity-50"
                        >
                            <Plus className="w-4 h-4" />
                            Add PDFs
                        </button>

                        <button
                            type="button"
                            onClick={handleUpload}
                            disabled={uploading}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium disabled:opacity-50"
                        >
                            {uploading
                                ? <Loader2 className="w-4 h-4 animate-spin" />
                                : <Upload className="w-4 h-4" />
                            }

                            {uploading ? 'Uploading…' : `Upload ${files.length} PDF(s)`}
                        </button>
                    </div>
                </div>
            )}

            {error && (
                <p className="flex items-center gap-1.5 text-xs text-red-400">
                    <AlertCircle className="w-4 h-4" />
                    {error}
                </p>
            )}
        </div>
    );
};

export default FileUpload;