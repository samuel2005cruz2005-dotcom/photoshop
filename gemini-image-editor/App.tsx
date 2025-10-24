
import React, { useState, useCallback, useRef } from 'react';
import type { ImageFile } from './types';
import { fileToBase64 } from './utils/fileUtils';
import { editImage } from './services/geminiService';

// --- Helper Icons --- //
const UploadIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
    </svg>
);

const DownloadIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
    </svg>
);

const SparklesIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z" />
  </svg>
);


// --- UI Components (defined outside App to prevent re-creation on re-renders) --- //

const ImagePanel: React.FC<{ imageSrc: string | null; title: string; onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void; children?: React.ReactNode }> = ({ imageSrc, title, onFileChange, children }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    return (
        <div className="flex flex-col gap-4 w-full">
            <h2 className="text-xl font-bold text-center text-gray-300">{title}</h2>
            <div className="aspect-square w-full rounded-2xl bg-gray-800 border-2 border-dashed border-gray-600 flex items-center justify-center overflow-hidden relative group">
                {imageSrc ? (
                    <img src={imageSrc} alt={title} className="object-contain w-full h-full" />
                ) : (
                    <div className="text-center text-gray-400">
                        <UploadIcon className="w-16 h-16 mx-auto mb-2" />
                        <p>Click or drag to upload image</p>
                    </div>
                )}
                {onFileChange && (
                    <>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/png, image/jpeg, image/webp"
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            onChange={onFileChange}
                        />
                    </>
                )}
                {children}
            </div>
        </div>
    );
};

const ResultPanel: React.FC<{ editedImage: string | null; isLoading: boolean; error: string | null }> = ({ editedImage, isLoading, error }) => {
    return (
        <div className="flex flex-col gap-4 w-full">
            <h2 className="text-xl font-bold text-center text-gray-300">Edited Image</h2>
            <div className="aspect-square w-full rounded-2xl bg-gray-800 border-2 border-dashed border-gray-600 flex items-center justify-center overflow-hidden relative group">
                {isLoading ? (
                    <div className="flex flex-col items-center gap-4 text-gray-400">
                        <svg className="animate-spin h-12 w-12 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <p>Generating your masterpiece...</p>
                    </div>
                ) : error ? (
                    <div className="p-4 text-center text-red-400">
                        <p className="font-bold">An Error Occurred</p>
                        <p className="text-sm">{error}</p>
                    </div>
                ) : editedImage ? (
                    <>
                        <img src={editedImage} alt="Edited result" className="object-contain w-full h-full" />
                        <a
                            href={editedImage}
                            download="edited-image.png"
                            className="absolute bottom-4 right-4 bg-indigo-600 text-white p-3 rounded-full hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500 transition-all opacity-0 group-hover:opacity-100"
                            aria-label="Download edited image"
                        >
                            <DownloadIcon className="w-6 h-6" />
                        </a>
                    </>
                ) : (
                    <div className="text-center text-gray-500">
                        <SparklesIcon className="w-16 h-16 mx-auto mb-2" />
                        <p>Your edited image will appear here</p>
                    </div>
                )}
            </div>
        </div>
    );
};


// --- Main App Component --- //

export default function App() {
    const [originalImage, setOriginalImage] = useState<ImageFile | null>(null);
    const [editedImage, setEditedImage] = useState<string | null>(null);
    const [prompt, setPrompt] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            try {
                const base64 = await fileToBase64(file);
                setOriginalImage({ file, base64 });
                setEditedImage(null);
                setError(null);
            } catch (err) {
                setError("Failed to read the image file.");
                console.error(err);
            }
        }
    }, []);
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!originalImage || !prompt.trim() || isLoading) {
            if (!originalImage) setError("Please upload an image first.");
            if (!prompt.trim()) setError("Please enter an editing prompt.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setEditedImage(null);

        try {
            const result = await editImage(originalImage.base64, originalImage.file.type, prompt);
            setEditedImage(result);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
            setError(errorMessage);
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleExamplePrompt = (example: string) => {
        setPrompt(example);
    }

    const examplePrompts = [
      "Make the shirt red",
      "Add a retro, grainy film filter",
      "Change the background to a beach at sunset",
      "Remove the person in the background",
      "Give the person sunglasses"
    ];

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 font-sans flex flex-col items-center p-4 sm:p-6 lg:p-8">
            <header className="text-center mb-8">
                <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-500">
                    Gemini Image Editor
                </h1>
                <p className="mt-2 text-lg text-gray-400 max-w-2xl mx-auto">
                    Transform your photos with simple text prompts. Let AI be your creative partner.
                </p>
            </header>

            <main className="w-full max-w-7xl flex-grow flex flex-col gap-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <ImagePanel title="Original Image" imageSrc={originalImage?.base64 || null} onFileChange={handleFileChange} />
                    <ResultPanel editedImage={editedImage} isLoading={isLoading} error={error} />
                </div>
                
                <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
                     <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="Describe your edit... e.g., 'Make the person wear a red shirt'"
                        className="w-full p-4 bg-gray-800 border-2 border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200 resize-none h-28"
                        rows={3}
                        disabled={isLoading}
                    />
                    <div className="flex flex-wrap gap-2 items-center">
                        <span className="text-sm text-gray-400">Try an example:</span>
                        {examplePrompts.map(p => (
                            <button key={p} type="button" onClick={() => handleExamplePrompt(p)} disabled={isLoading} className="px-3 py-1 text-sm bg-gray-700 hover:bg-gray-600 rounded-full transition-colors disabled:opacity-50">
                                {p}
                            </button>
                        ))}
                    </div>
                     <button
                        type="submit"
                        disabled={isLoading || !originalImage}
                        className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white font-bold py-4 px-6 rounded-xl hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500 transition-all duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed"
                    >
                        {isLoading ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Generating...
                            </>
                        ) : (
                           <>
                            <SparklesIcon className="w-6 h-6" />
                            Generate Edit
                           </>
                        )}
                    </button>
                </form>
            </main>
        </div>
    );
}
