import { useEffect } from 'react';
import { recordRead } from './popularClicks.js';

const TICK_MS = 1000;

/* 文章详情页：可见停留时长达到阈值（分钟）时记一次有效阅读。
 *
 * - 只累计 document.visibilityState === 'visible' 的时间，切到后台不算；
 * - 每次挂载最多记 1 次；卸载时结算最后一段，避免「差一秒」漏记；
 * - StrictMode 的双挂载由各自的 counted 标志隔离，短暂的首个 effect 不会误记；
 * - 计时只影响本地点击量，不发起任何请求、不读改文章正文。
 */
export function useReadCount(title, thresholdMinutes) {
  useEffect(() => {
    if (!title || !Number.isFinite(thresholdMinutes) || thresholdMinutes <= 0) {
      return () => {};
    }

    const thresholdMs = thresholdMinutes * 60 * 1000;
    let accumulated = 0;
    let visibleSince = document.visibilityState === 'visible' ? Date.now() : null;
    let counted = false;

    const settle = () => {
      if (visibleSince === null) return;
      accumulated += Date.now() - visibleSince;
      visibleSince = null;
    };

    const commit = () => {
      if (counted || accumulated < thresholdMs) return;
      counted = true;
      recordRead(title);
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        visibleSince = Date.now();
      } else {
        settle();
        commit();
      }
    };

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible' && visibleSince !== null) {
        const now = Date.now();
        accumulated += now - visibleSince;
        visibleSince = now;
      }
      commit();
    }, TICK_MS);

    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      settle();
      commit();
    };
  }, [title, thresholdMinutes]);
}
