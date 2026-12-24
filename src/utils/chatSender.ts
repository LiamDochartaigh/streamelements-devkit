import type { WidgetEvents } from '@/se-types';
import type { DevKitCache } from '@/types/cache-types';
import { GenerateMessageEvent } from './events';

// A chat message from the viewer set up in the Chat tab.
export function messageFromSender(cache: DevKitCache, message: { text: string; renderedText: string; highlighted?: boolean; rewardId?: string }): WidgetEvents {
    const badges = [cache.firstBadge, cache.secondBadge].filter(badge => badge && badge.type !== 'no-badge-selected');
    return GenerateMessageEvent({
        text: message.text,
        renderedText: message.renderedText,
        name: cache.displayName || undefined,
        userId: cache.userId,
        displayColor: cache.displayColor,
        channel: cache.sendMsgAsBroadcaster && cache.displayName ? cache.displayName.toLowerCase() : undefined,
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
