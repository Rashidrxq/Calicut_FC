import type {ReactNode} from 'react';
export function Loading({children='Loading preview records…'}:{children?:ReactNode}){return <p role="status" aria-live="polite">{children}</p>}
export function Empty({children='No records in this preview.'}:{children?:ReactNode}){return <p>{children}</p>}
export function ErrorMessage({children}:{children:ReactNode}){return <p role="alert">{children}</p>}
export function Notification({children}:{children:ReactNode}){return <p role="status" aria-live="polite" className="cms-notification">{children}</p>}
