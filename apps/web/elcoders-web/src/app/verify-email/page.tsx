import ElcodersLogo from '../elcoders-logo';

export default async function Page({searchParams}:{searchParams:Promise<{verified?:string}>}){
  const {verified}=await searchParams;
  return <main className="shell"><div className="auth-wrap"><section className="auth-card"><ElcodersLogo size="large"/><h1>{verified==='1'?'Email verified':'Check your inbox'}</h1><p>{verified==='1'?'Your EL CODERS email is confirmed. Sign in to continue.':'Open the verification link we sent to your email. Once verified, sign in to continue.'}</p><a className="button" href="/login">{verified==='1'?'Sign in':'Return to sign in'}</a></section></div></main>
}
