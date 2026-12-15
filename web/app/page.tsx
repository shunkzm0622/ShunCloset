import {redirect} from 'next/navigation'
import {requireChatGPTUser} from './chatgpt-auth'
export default async function Home(){await requireChatGPTUser('/');redirect('/closet.html')}
