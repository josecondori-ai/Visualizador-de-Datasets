# 📊 Visualizador de Datasets  

Aplicación web que permite **subir y visualizar datasets en formato CSV o JSON**, mostrando tablas dinámicas y gráficos interactivos.  

Construido con:  
- ⚛️ **React**  
- 🎨 **TailwindCSS**  
- 📂 **PapaParse** (para procesar CSV/JSON)  
- 📈 **D3.js** (para gráficos interactivos)  

---

## 🚀 Funcionalidades  
- Subir datasets en formato **CSV o JSON**.  
- Visualización en tabla con paginación y ordenamiento.  
- Generación automática de gráficos básicos con **D3.js**.  
- Diseño moderno y responsivo con **TailwindCSS**.  
- Modo claro/oscuro.  
- Ejemplos precargados para probar sin necesidad de cargar archivos.  

---

## 📂 Estructura del proyecto  
```bash
├── /src
│   ├── components/     # Componentes modulares (Tabla, Gráficos, Upload)
│   ├── pages/          # Páginas principales
│   ├── utils/          # Funciones para parseo y limpieza de datos
│   ├── App.js          # Componente principal
│   ├── index.css       # Estilos globales con Tailwind
├── /public
│   ├── datasets/       # Ejemplos de CSV/JSON
└── README.md
```

🧪 Ejemplo de uso

Subir un archivo CSV o JSON con datos estructurados.

Automáticamente se mostrará:

Una tabla interactiva con los registros.

Un conjunto de gráficos (barras, líneas, torta) generados con D3.js.

👉 Ejemplo de dataset (CSV):
