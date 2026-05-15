import { ActivityIndicator, View } from 'react-native';
import { useRouter } from 'expo-router';

import {
  Screen,
  Card,
  Text,
  RetentionChart,
  StreakWidget,
  EmptyState,
  Button,
} from '@/ui/components';
import {
  useDailyBucketsQuery,
  useStreakQuery,
  useTotalsQuery,
  useWeakWordsQuery,
} from '@/data/queries/statsQueries';

export default function StatsScreen() {
  const router = useRouter();
  const buckets = useDailyBucketsQuery(14);
  const streak = useStreakQuery();
  const weak = useWeakWordsQuery(8);
  const totals = useTotalsQuery();

  const isLoading =
    buckets.isLoading || streak.isLoading || weak.isLoading || totals.isLoading;

  if (isLoading) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator />
        </View>
      </Screen>
    );
  }

  const noData = (totals.data?.totalReviews ?? 0) === 0;

  return (
    <Screen scroll>
      <View className="gap-4">
        <Text variant="h1">Thống kê</Text>

        {noData ? (
          <EmptyState
            icon="stats-chart-outline"
            title="Chưa có dữ liệu ôn tập"
            description="Thống kê sẽ xuất hiện sau khi bạn hoàn thành bài quiz đầu tiên."
            action={<Button title="Bắt đầu quiz" onPress={() => router.push('/study/quiz')} />}
          />
        ) : (
          <>
            <Card>
              <StreakWidget
                current={streak.data?.current ?? 0}
                longest={streak.data?.longest ?? 0}
              />
            </Card>

            <View className="flex-row gap-3">
              <Card className="flex-1">
                <Text variant="caption" tone="muted">
                  Hôm nay
                </Text>
                <Text variant="display" className="mt-1">
                  {totals.data?.reviewsToday ?? 0}
                </Text>
              </Card>
              <Card className="flex-1">
                <Text variant="caption" tone="muted">
                  Từ trước đến nay
                </Text>
                <Text variant="display" className="mt-1">
                  {totals.data?.totalReviews ?? 0}
                </Text>
              </Card>
              <Card className="flex-1">
                <Text variant="caption" tone="muted">
                  Ghi nhớ
                </Text>
                <Text variant="display" className="mt-1">
                  {Math.round((totals.data?.retentionPct ?? 0) * 100)}%
                </Text>
              </Card>
            </View>

            <Card>
              <Text variant="h3">Đường cong ghi nhớ</Text>
              <RetentionChart data={buckets.data ?? []} height={180} />
            </Card>

            <Card>
              <Text variant="h3">Từ yếu cần chú ý</Text>
              <Text variant="bodySm" tone="muted" className="mt-1">
                Những từ có tỉ lệ sai cao nhất trong 30 ngày qua. Hãy ưu tiên ôn lại các từ này.
              </Text>
              {(weak.data?.length ?? 0) === 0 ? (
                <Text tone="muted" className="mt-3">
                  Chưa có từ yếu. Tiếp tục luyện tập nhé.
                </Text>
              ) : (
                <View className="mt-3 gap-2">
                  {(weak.data ?? []).map((w) => (
                    <View
                      key={w.wordId}
                      className="flex-row items-center justify-between rounded-md bg-bg-subtle px-3 py-2"
                    >
                      <View className="flex-1 pr-3">
                        <Text className="font-semibold">{w.term}</Text>
                        {w.ipa ? (
                          <Text variant="bodySm" tone="subtle">
                            /{w.ipa}/
                          </Text>
                        ) : null}
                      </View>
                      <View className="items-end">
                        <Text variant="bodySm" tone="danger" className="font-semibold">
                          {Math.round(w.failureRate * 100)}%
                        </Text>
                        <Text variant="caption" tone="subtle">
                          {w.failures}/{w.reviewed}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </Card>
          </>
        )}
      </View>
    </Screen>
  );
}
