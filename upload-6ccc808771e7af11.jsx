import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'
function supportsWebGL(){try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'));}catch(e){return false;}}
const root=document.getElementById('root')
if(!supportsWebGL()){root.innerHTML='<p style="font:16px sans-serif;color:#f1ece2;background:#0b1420;margin:0;padding:20px;min-height:100vh">This browser could not start the 3D view. Please open Neuroverse in Safari or Chrome.</p>'}
else createRoot(root).render(<App/>)
