import {useEffect,useMemo,useRef,useState} from "react";
import {readStorePreview} from "./store-preview-model";

const storageKey = "cfc-store-preview-v1";
export function useStorePreview(products){
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [favorites, setFavorites] = useState([]);
  const [savedOnly, setSavedOnly] = useState(false);
  const [bag, setBag] = useState([]);
  const [ready, setReady] = useState(false);
  const [panel, setPanel] = useState(null);
  const [size, setSize] = useState("");
  const dialog = useRef(null);
  const lastTrigger = useRef(null);

  useEffect(() => {
    try {
      const saved = readStorePreview(localStorage,storageKey,products);
      setBag(saved.bag);setFavorites(saved.favorites);
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(storageKey, JSON.stringify({ bag, favorites })); } catch {}
  }, [bag, favorites, ready]);
  useEffect(() => {
    if (panel && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [panel]);

  const count = bag.reduce((sum, line) => sum + line.qty, 0);
  const visible = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = products.filter(p => (category === "All" || p.category === category)
      && (!savedOnly || favorites.includes(p.id))
      && (p.name + " " + p.category + " " + p.description).toLowerCase().includes(normalizedQuery));
    if (sort === "az") filtered.sort((a,b) => a.name.localeCompare(b.name));
    return filtered;
  }, [products, category, query, sort, savedOnly, favorites]);
  const selected = products.find(p => p.id === panel);
  function choose(value) { setCategory(value); setSavedOnly(false); }
  function open(value, event) {
    lastTrigger.current = event.currentTarget;
    const product = products.find(p => p.id === value);
    setSize(product?.sizes.length === 1 ? product.sizes[0] : "");
    setPanel(value);
  }
  function close() { setPanel(null); lastTrigger.current?.focus(); }
  function favorite(id) { setFavorites(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev,id]); }
  function add() {
    if (!selected?.sizes.includes(size)) return;
    setBag(prev => {
      const existing = prev.find(l => l.id === selected.id && l.size === size);
      return existing ? prev.map(l => l === existing ? {...l,qty:Math.min(20,l.qty+1)} : l)
        : [...prev,{id:selected.id,size,qty:1}];
    });
    setPanel("bag");
  }
  function remove(id, variant) { setBag(prev=>prev.filter(x=>x.id!==id||x.size!==variant)); }
  function quantity(id, variant, delta) {
    setBag(prev => prev.map(l => l.id === id && l.size === variant ? {...l,qty:Math.min(20,l.qty+delta)} : l).filter(l => l.qty > 0));
  }
  return {category,setCategory,query,setQuery,sort,setSort,favorites,savedOnly,setSavedOnly,bag,panel,size,setSize,dialog,count,visible,selected,choose,open,close,favorite,add,remove,quantity};
}
