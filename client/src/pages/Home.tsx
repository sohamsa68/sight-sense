import { useState, useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, Image as ImageIcon, X, Sparkles, Loader2, ArrowRight } from "lucide-react";
import { useIdentifyImage } from "@/hooks/use-identifications";

// Helper to convert File to Base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const { mutate: identify, isPending, data, reset } = useIdentifyImage();

  // Cleanup object URL to avoid memory leaks
  useEffect(() => {
    return () => {
      if (previewUrl && !previewUrl.startsWith("data:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      reset(); // Clear previous results
    }
  }, [reset]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    maxFiles: 1,
    multiple: false,
  });

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
    setPreviewUrl(null);
    reset();
  };

  const handleIdentify = async () => {
    if (!file) return;
    try {
      const base64 = await fileToBase64(file);
      identify(base64);
    } catch (err) {
      console.error("Failed to read file", err);
    }
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col items-center py-20 px-4 sm:px-6">
      
      {/* Abstract Background Decor */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />

      <main className="w-full max-w-2xl relative z-10 flex flex-col gap-10">
        
        {/* Header */}
        <header className="text-center space-y-4">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center justify-center p-3 rounded-2xl bg-secondary/50 text-foreground mb-4 shadow-soft"
          >
            <Sparkles className="w-6 h-6" />
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-4xl sm:text-5xl md:text-6xl font-bold text-foreground tracking-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Sight Sense.
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="text-lg text-muted-foreground max-w-md mx-auto leading-relaxed"
          >
            Upload any image and let our AI decipher its contents with remarkable precision.
          </motion.p>
        </header>

        {/* Upload & Action Area */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col gap-6"
        >
          {/* Dropzone */}
          <div 
            {...getRootProps()} 
            className={`
              relative group overflow-hidden rounded-3xl transition-all duration-500 ease-out cursor-pointer
              ${previewUrl ? 'bg-secondary/30 border-transparent shadow-float' : 'bg-background border-2 border-dashed hover:border-primary/50 hover:bg-secondary/50'}
              ${isDragActive ? 'border-primary bg-primary/5 scale-[1.02]' : 'border-border'}
            `}
          >
            <input {...getInputProps()} />
            
            <AnimatePresence mode="wait">
              {!previewUrl ? (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center py-24 px-6 text-center"
                >
                  <div className="w-16 h-16 mb-6 rounded-2xl bg-secondary flex items-center justify-center text-muted-foreground group-hover:scale-110 group-hover:text-foreground transition-all duration-500">
                    <UploadCloud className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2 text-foreground">Click or drag image here</h3>
                  <p className="text-sm text-muted-foreground">Supports JPG, PNG, WEBP</p>
                </motion.div>
              ) : (
                <motion.div 
                  key="preview"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="relative aspect-video w-full overflow-hidden flex items-center justify-center bg-black/5"
                >
                  <img 
                    src={previewUrl} 
                    alt="Preview" 
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
                  
                  <button
                    onClick={handleClear}
                    className="absolute top-4 right-4 p-2 rounded-full bg-white/90 text-black shadow-lg hover:bg-white hover:scale-110 active:scale-95 transition-all duration-200 z-20 backdrop-blur-md"
                    aria-label="Remove image"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Action Button */}
          <AnimatePresence>
            {previewUrl && (
              <motion.button
                initial={{ opacity: 0, y: -10, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: -10, height: 0 }}
                onClick={handleIdentify}
                disabled={isPending}
                className="w-full py-4 px-6 rounded-2xl font-semibold text-lg bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 active:shadow-md disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none transition-all duration-300 flex items-center justify-center gap-3 overflow-hidden relative"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    Identify Image
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
                
                {/* Button shine effect */}
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent hover:animate-[shimmer_1.5s_infinite]" />
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Result Area */}
        <AnimatePresence>
          {data && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="glass-panel rounded-3xl p-8 md:p-10 relative overflow-hidden space-y-8"
            >
              <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
              
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-primary/5 rounded-lg text-primary">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-semibold font-display">Analysis Result</h3>
                </div>
                
                <div className="prose prose-gray dark:prose-invert max-w-none">
                  <p className="text-lg leading-relaxed text-foreground/90 whitespace-pre-wrap">
                    {data.result}
                  </p>
                </div>
              </div>

              <div className="pt-8 border-t border-border/50">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-primary/5 rounded-lg text-primary">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-semibold font-display">System Details</h3>
                </div>
                
                <div className="grid gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 font-medium text-foreground">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      Creator
                    </div>
                    <p className="text-muted-foreground leading-relaxed pl-3.5">
                      This application was conceptualized and developed by the Replit Agent, an autonomous software engineer designed to build high-quality web applications.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 font-medium text-foreground">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      Development Timeline
                    </div>
                    <p className="text-muted-foreground leading-relaxed pl-3.5">
                      The project was built on March 2, 2026, utilizing modern full-stack technologies to ensure a seamless and performant user experience.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 font-medium text-foreground">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      Technical Stack
                    </div>
                    <p className="text-muted-foreground leading-relaxed pl-3.5">
                      Powered by a sophisticated stack including React for the interface, Express for the backend, and Google's Gemini AI for advanced image recognition capabilities.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </main>
    </div>
  );
}
