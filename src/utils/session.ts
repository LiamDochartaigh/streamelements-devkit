import cloneDeep from 'lodash/cloneDeep';
import defaults from '@/assets/SessionUpdateData.json';
import type { WidgetEvents } from '@/se-types';

type Session = Record<string, any>;

const MAX_RECENT = 25;
const SUB_POINTS: Record<string, number> = { 2000: 2, 3000: 6 };

// Always a copy: the test tools change sessions in place, which would otherwise change the defaults too.
export const freshSession = (): Session => cloneDeep(defaults.session);

// Sessions saved by an older version of the kit can miss keys.
export const completeSession = (saved: Session | undefined): Session => ({ ...freshSession(), ...cloneDeep(saved ?? {}) });

// Counts an event the way StreamElements does before it sends onSessionUpdate.
export function applyToSession(session: Session, { listener, event }: WidgetEvents, now = new Date()) {
    const add = (key: string, field: 'count' | 'amount', by: number) => {
        session[key] = { ...session[key], [field]: (Number(session[key]?.[field]) || 0) + by };
    };
    const remember = (key: string, entry: object) => {
        session[key] = [{ ...entry, createdAt: now.toISOString() }, ...(session[key] ?? [])].slice(0, MAX_RECENT);
    };

    switch (listener) {
        case 'follower-latest':
            for (const period of ['session', 'week', 'month', 'total']) add(`follower-${period}`, 'count', 1);
            add('follower-goal', 'amount', 1);
            session['follower-latest'] = { name: event.name };
            remember('follower-recent', { name: event.name, type: 'follower' });
            break;
        case 'subscriber-latest': {
            // The gift itself is not a sub. Each receiver has an event of their own.
            if (event.bulkGifted) break;
            const { name, amount, tier = '1000', message = '', sender = '' } = event;
            for (const period of ['session', 'week', 'month', 'total']) add(`subscriber-${period}`, 'count', 1);
            add('subscriber-goal', 'amount', 1);
            add('subscriber-points', 'amount', SUB_POINTS[tier] ?? 1);
            session['subscriber-latest'] = { name, amount, tier, message };
            const kind = event.gifted ? 'gifted' : amount > 1 ? 'resub' : 'new';
            add(`subscriber-${kind}-session`, 'count', 1);
            session[`subscriber-${kind}-latest`] = { name, amount, message, ...(kind === 'gifted' && { sender, tier }) };
            remember('subscriber-recent', { name, amount, tier, type: 'subscriber' });
            break;
        }
        case 'cheer-latest':
        case 'tip-latest': {
            const kind = listener === 'cheer-latest' ? 'cheer' : 'tip';
            const { name, amount, message = '' } = event;
            for (const key of ['session', 'week', 'month', 'total', 'goal']) add(`${kind}-${key}`, 'amount', amount);
            add(`${kind}-count`, 'count', 1);
            session[`${kind}-latest`] = { name, amount, message };
            for (const period of ['session', 'weekly', 'monthly', 'alltime']) {
                const donation = `${kind}-${period}-top-donation`;
                if (amount > (session[donation]?.amount ?? 0)) session[donation] = { name, amount };
                // Only the leader's total is known, so anyone else has to beat it in one go.
                const donator = `${kind}-${period}-top-donator`;
                const leader = session[donator] ?? { name: '', amount: 0 };
                if (leader.name === name) session[donator] = { name, amount: leader.amount + amount };
                else if (amount > leader.amount) session[donator] = { name, amount };
            }
            remember(`${kind}-recent`, { name, amount, type: kind });
            break;
        }
        case 'raid-latest':
            session['raid-latest'] = { name: event.name, amount: event.amount };
            remember('raid-recent', { name: event.name, amount: event.amount, type: 'raid' });
            break;
    }
}
