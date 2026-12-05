import type { APIRoute } from 'astro';
import data from '../../../data/parkings.json';

// Se genera en el build: la página lo pide al pulsar «Cerca de mí» y el service worker lo guarda.
// Sin `id`: el navegador no lo usa y es lo que más pesa.
const body = JSON.stringify({ ...data, parkings: data.parkings.map(({ id: _id, ...p }) => p) });
export const GET: APIRoute = () => new Response(body, { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
