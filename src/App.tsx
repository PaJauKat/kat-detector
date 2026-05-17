import { useState } from 'react'
import capImg from "./assets/pantallazo.png"
import objImg from "./assets/boton_objetivo.png"
import JSZip from 'jszip';
import { ResultCard } from './components/ResultCard';

const PROCESS_IMAGE_URL = "http://127.0.0.1:8000/process-image";

interface ImagenEstado {
    file: File | null;
    preview: string;
}

let capture: ImagenEstado = {file: null, preview: capImg};
let objetivo: ImagenEstado = {file: null, preview: objImg};

export type Resultado = {
    id: string
    blobUrl: string,
    info: string,
    detectorType: string,
    tiempo: number | undefined
};

export interface ImagenRecibida {
    fileName: string;
    blobUrl: string;
}

export interface ResultManifest{
    id: string;
    tipo: string;
    text: string;
    tiempo: number;
}

function App() {
    const [resultados, setResultados] = useState<Resultado[]>([]);

    async function procesarImagenes() {
        console.log("Presionado");
        const formData = new FormData();

        if(capture.file === null){
            const capBlob = await urlToBlob(capImg); 
            formData.append("file_cap", capBlob, "capture.png");
        }else{
            formData.append("file_cap", capture.file, "captura.png");
        }

        if (objetivo.file === null) {
            const objBlob = await urlToBlob(objImg);
            formData.append("file_obj", objBlob, "objetivo.png");
        }else{
            formData.append("file_obj", objetivo.file, "objetivo.png");
        }

        const response = await fetch("http://127.0.0.1:8000/process-image", {
            method: "POST",
            body: formData
        });

        if (!response.ok) {
            console.error("Error en la petición");
            return;
        }

        const buffer = await response.arrayBuffer();
        const zip = new JSZip();
        const content = await zip.loadAsync(buffer);
        const archivos: ImagenRecibida[] = []

    
        let manifestJson: Record<string, ResultManifest> = {};

        const fileNames = Object.keys(content.files);
        
        for (const fileName of fileNames) {
            const file = content.files[fileName]
            if (!file.dir && /\.(png|jpe?g|gif|webp|svg)$/i.test(fileName)) {
                const blob = await file.async("blob");
                const urlGenerada = URL.createObjectURL(blob);

                archivos.push({
                    fileName: file.name,
                    blobUrl: urlGenerada
                });
            }else if (!file.dir && fileName.endsWith("json")) {
                const s = await file.async("string")
                manifestJson = JSON.parse(s)
            }
        }

        const nuevosResultados: Resultado[] = archivos.map((f, idx) => ({
            id: manifestJson[f.fileName]?.id ?? idx.toString(),
            blobUrl: f.blobUrl,
            info: manifestJson[f.fileName]?.text ?? "No info",
            detectorType: manifestJson[f.fileName]?.tipo ?? "No tipo",
            tiempo: manifestJson[f.fileName]?.tiempo
        }));

        
        setResultados(nuevosResultados);
    }

    return (
        <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center p-10">
            <h1 className="text-3xl font-bold mb-6">KatImageDetector</h1>

            <div className='flex gap-2'>
                <div className="bg-slate-800 p-4 rounded">
                    <input type='file'/>
                    <img src={objImg} className='max-w-96' />
                </div>
                <div className="bg-slate-800 p-4 rounded">
                    <input type='file' />
                    <img src={capImg} className='max-w-96' />
                </div>
            </div>

            <button className='bg-amber-300 mt-8 rounded-lg p-2 hover:bg-amber-800' onClick={procesarImagenes}>Procesar</button>

            <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 p-4'>
                {resultados.map(x => <ResultCard key={x.id} result={x}/>)}
            </div>
        </div>
    )
}

// Función helper para convertir cualquier ruta o base64 en Blob de forma segura
async function urlToBlob(url: string) {
    // Si ya es un Base64 de tipo data:image...
    if (url.startsWith('data:')) {
        const res = await fetch(url);
        return await res.blob();
    }
    // Si es una ruta local/remota, aseguramos que use la URL absoluta del frontend
    const absoluteUrl = new URL(url, window.location.origin).href;
    const res = await fetch(absoluteUrl);
    return await res.blob();
}

export default App