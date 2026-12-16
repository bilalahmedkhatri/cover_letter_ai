'use client';
import Link from 'next/link';
import { useFormState } from '../../contexts/FormStateContext';
import { localizedPath } from '../../services/routing';
import type { Locale } from '../../types';

export default function GuideUseOutline({locale,prompt,label}:{locale:Locale;prompt:string;label:string}) {
  const {setUserData,setCurrentStep}=useFormState();
  return <Link className="nl-btn" href={localizedPath(locale,'/dashboard')} onClick={()=>{
    setUserData(previous=>({...previous,customInstruction:prompt,documentType:'letter',letterType:'job'}));
    setCurrentStep(1);
  }}>{label}</Link>;
}
