import type { WidgetEvents } from '@/se-types';
import type { DevKitCache } from '@/types/cache-types';
import { GenerateMessageEvent } from './events';

// A chat message from the viewer set up in the Chat tab.
export function messageFromSender(cache: DevKitCache, message: { renderedText: string; highlighted?: boolean; rewardId?: string }): WidgetEvents {
    const badges = [cache.firstBadge, cache.secondBadge].filter(badge => badge && badge.type !== 'no-badge-selected');
    return GenerateMessageEvent({
        renderedText: message.renderedText,
        name: cache.displayName || undefined,
        userId: cache.userId,
        displayColor: cache.displayColor,
        asBroadcaster: cache.sendMsgAsBroadcaster,
        badges,
        tags: {
            ...(cache.sendMsgAsModerator && { mod: '1' }),
            ...(cache.sendMsgAsSubscriber && { subscriber: '1' }),
            ...(cache.sendAsFirstMessage && { 'first-msg': '1' }),
            ...(message.highlighted && { 'msg-id': 'highlighted-message' }),
            ...(message.rewardId && { 'custom-reward-id': message.rewardId }),
        },
    });
}
