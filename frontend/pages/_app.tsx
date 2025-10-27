import '../styles/globals.css'
import type { AppProps } from 'next/app'
import PermanentDrawerLeft from '../src/components/PermanentDrawerLeft'

export default function App({ Component, pageProps }: AppProps) {
  return (
    <PermanentDrawerLeft>
      <Component {...pageProps} />
    </PermanentDrawerLeft>
  )
}
