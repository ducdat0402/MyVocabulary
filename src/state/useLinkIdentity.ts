import { useState } from 'react';
import { Alert } from 'react-native';

import { supabase } from '@/data/supabase/client';
import { createLogger } from '@/utils/logger';

const log = createLogger('linkIdentity');

/**
 * Email-OTP based account linking. Anonymous users can attach an email so
 * their progress survives a device reinstall. Phase 8 will add Google/Apple.
 *
 * Flow:
 *   1. user types email -> we send OTP via signInWithOtp + shouldCreateUser=false
 *      WARNING: signInWithOtp with shouldCreateUser=true would create a NEW user
 *      and orphan the anonymous one.
 *   2. To LINK, we use updateUser({ email }) which sends a confirmation email
 *      to the new address. Once they click the link, the auth.users row's
 *      email is set and is_anonymous flips to false.
 */
export function useLinkIdentity() {
  const [pending, setPending] = useState(false);

  const linkEmail = async (email: string): Promise<boolean> => {
    if (!email || !email.includes('@')) {
      Alert.alert('Invalid email', 'Enter a valid email address.');
      return false;
    }
    setPending(true);
    try {
      const { error } = await supabase.auth.updateUser({ email });
      if (error) throw error;
      Alert.alert(
        'Xác nhận email',
        `Chúng tôi đã gửi liên kết xác nhận tới ${email}. Hãy bấm vào liên kết để hoàn tất liên kết tài khoản MV.`,
      );
      return true;
    } catch (e) {
      log.error('linkEmail failed', e);
      Alert.alert(
        'Không thể liên kết email',
        e instanceof Error ? e.message : 'Lỗi không xác định. Vui lòng thử lại.',
      );
      return false;
    } finally {
      setPending(false);
    }
  };

  return { linkEmail, pending };
}
