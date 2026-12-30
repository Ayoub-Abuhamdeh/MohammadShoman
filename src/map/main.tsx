import ReactDOM from 'react-dom/client';
import '../index.css';
import './map.css';
import MapPage from './MapPage';

document.documentElement.classList.add('dark');
document.documentElement.dir = 'rtl';
ReactDOM.createRoot(document.getElementById('root')!).render(<MapPage />);
