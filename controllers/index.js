// Bütün controller-ləri qeydiyyatdan keçirir (import yan təsiri ilə route() çağırılır).
import './auth';
import './listings';
import './arenas';
import './tournaments';
import './social';
import './admin';
import './media';

export { dispatch } from './router';
