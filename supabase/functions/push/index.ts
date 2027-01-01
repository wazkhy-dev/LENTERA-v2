import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';
import webpush from 'npm:web-push@3.6.7';
import { handlePushRequest } from './handler.js';

Deno.serve((req) =>
  handlePushRequest(req, {
    env: (name) => Deno.env.get(name) || '',
    createClient,
    sendWebPush: async (subscription, payload, { vapidSubject, vapidPublic, vapidPrivate }) => {
      webpush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);
      return webpush.sendNotification(subscription, payload);
    },
  })
);
