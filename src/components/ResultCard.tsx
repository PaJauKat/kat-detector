import { useState } from "react";
import type { Resultado } from "../App";
import logo from "../assets/react.svg";

export function ResultCard({result}:{result: Resultado}) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <div className="max-w-sm rounded overflow-hidden shadow-lg bg-white hover:scale-105 transition-transform duration-300">
                {/* Imagen principal */}
                <img className="w-full h-64 object-cover cursor-zoom-in" src={result.blobUrl} alt="Resultado" onClick={()=> setIsOpen(true)}/>

                <div className="px-6 py-4">
                    <p className="text-gray-700 text-base italic">
                        "{result.info}"
                    </p>
                </div>

                <div className="px-6 pb-4 flex items-center">
                    <img className="w-10 h-10 rounded-full mr-4" src={logo} alt="pene" />
                    <div className="text-sm">
                        <p className="text-gray-900 leading-none font-bold">{result.tiempo}</p>
                        <p className="text-gray-600">@{result.detectorType}</p>
                    </div>
                </div>
            </div>

            {/* MODAL: Solo se renderiza si isOpen es true */}
            {isOpen && (
                <div 
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 p-4 animate-fade-in"
                    onClick={() => setIsOpen(false)} // Cierra al hacer clic afuera
                >
                    {/* Botón de cerrar (X) */}
                    <button 
                        className="absolute top-4 right-4 text-white text-3xl font-bold hover:text-gray-300"
                        onClick={() => setIsOpen(false)}
                    >
                        &times;
                    </button>

                    {/* Imagen en tamaño grande */}
                    <img 
                        className="max-w-full max-h-[90vh] rounded shadow-2xl object-contain cursor-zoom-out"
                        src={result.blobUrl} 
                        alt="Resultado ampliado"
                        onClick={(e) => e.stopPropagation()} // Evita que se cierre al hacer clic en la propia imagen
                    />
                </div>
            )}
        </>
        
    )
}