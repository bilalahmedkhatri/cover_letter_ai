'use client';
import { useEffect } from 'react';
import { initLandingMotion } from './landing-motion';
export default function LandingMotion() {
  useEffect(() => {
    const root = document.getElementById('nl-top');
    if (root) return initLandingMotion(root);
  }, []);
  return null;
}
