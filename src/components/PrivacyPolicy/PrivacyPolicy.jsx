import React from 'react';
import ContentPage from '../ui/ContentPage.jsx';
import { useLang } from '../../hooks/useLang';

export default function PrivacyPolicy() {
  const { t } = useLang();
  return <ContentPage page="Privacy_Policy" title={t('PrivacyPolicy')} icon="icon-[mdi--shield-account-outline]" />;
}
