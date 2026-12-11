import {render,screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {it,expect,vi,afterEach} from 'vitest';
import {Explore} from './pages/Explore';
import {EventCard} from './components/EventCard';
import {Event} from './lib/types';
export const event:Event={id:'1',code:'LIVE',name:'Saffron Sessions',venue:'Campus lawns',category:'concert',date:'2035-01-10T18:00:00Z',price:499,seatsAvailable:5,capacity:100};
afterEach(()=>vi.unstubAllGlobals());
it('shows events and applies a name or venue search',async()=>{
 const fetch=vi.fn().mockResolvedValue({ok:true,status:200,json:async()=>({items:[event],total:1,page:1,limit:12})});vi.stubGlobal('fetch',fetch);
 render(<QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><Explore onBook={vi.fn()} onSmartSearch={vi.fn()}/></QueryClientProvider>);
 expect(await screen.findByText('Saffron Sessions')).toBeVisible();await userEvent.type(screen.getByRole('searchbox'),'Campus');await userEvent.click(screen.getByRole('button',{name:'Search events'}));
 expect(fetch).toHaveBeenLastCalledWith(expect.stringContaining('q=Campus'),expect.any(Object));expect(screen.getByText('Only 5 left')).toBeVisible();
});
it.each([[0,'2035-01-10T18:00:00Z','Sold out'],[5,'2020-01-01T00:00:00Z','Event already started']] as const)('explains disabled booking for %s seats', (seats,date,label)=>{
 render(<EventCard event={{...event,seatsAvailable:seats,date}} onBook={vi.fn()}/>);expect(screen.getByRole('button',{name:label})).toBeDisabled();
});
