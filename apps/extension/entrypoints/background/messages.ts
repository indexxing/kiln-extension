// Copyright (C) 2026 Index
// Kiln - a quality-of-life browser extension for Polytoria.com
//
// This program is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with this program. If not, see <https://www.gnu.org/licenses/>.

import { Extension } from "@kiln/schemas";
import { onMessage } from "@/utils/messaging";
import { _messageSoundMarks } from "@/utils/storage";
import { expireKVCache } from "@/utils/utilities";
import { handle, safeFetch, withAuthSession } from "./shared";

const authHeaders = (token: string) => ({
	Authorization: `Bearer ${token}`,
	"x-kiln-version": browser.runtime.getManifest().version,
});

let soundClaims: Promise<unknown> = Promise.resolve();

onMessage("claimMessageSound", ({ data: { userId, direct, group } }) => {
	const claim = soundClaims.then(async () => {
		const marks = await _messageSoundMarks.getValue();
		const mark = marks[userId];
		await _messageSoundMarks.setValue({
			...marks,
			[userId]: {
				direct: Math.max(direct, mark?.direct ?? 0),
				group: Math.max(group, mark?.group ?? 0),
			},
		});
		return !!mark && (direct > mark.direct || group > mark.group);
	});
	soundClaims = claim.catch(() => {});
	return claim;
});

onMessage("setMessagingEnabled", ({ data: { userId, enabled } }) =>
	handle(async () => {
		const result = await withAuthSession(userId, (token, config) =>
			safeFetch(
				`${config.resolvedUrls.extension}messages/settings`,
				Extension.MessagingSettingsApi,
				{
					method: "PUT",
					headers: authHeaders(token),
					body: JSON.stringify({ enabled }),
				},
			),
		);
		return result.data.enabled;
	}),
);

onMessage("getDirectConversations", ({ data: userId }) =>
	handle(async () =>
		withAuthSession(userId, (token, config) =>
			safeFetch(
				`${config.resolvedUrls.extension}messages/conversations`,
				Extension.DirectConversationsApi,
				{ headers: authHeaders(token) },
			),
		),
	),
);

onMessage("getDirectRequests", ({ data: userId }) =>
	handle(async () =>
		withAuthSession(userId, (token, config) =>
			safeFetch(
				`${config.resolvedUrls.extension}messages/requests`,
				Extension.DirectRequestsApi,
				{ headers: authHeaders(token) },
			),
		),
	),
);

onMessage("respondDirectRequest", ({ data: { userId, partnerId, accept } }) =>
	handle(async () => {
		await withAuthSession(userId, (token, config) =>
			safeFetch(
				`${config.resolvedUrls.extension}messages/requests/${partnerId}/${accept ? "accept" : "decline"}`,
				Extension.NullDataApi,
				{ method: "POST", headers: authHeaders(token) },
			),
		);
		await expireKVCache("state", String(userId));
		return null;
	}),
);

onMessage("getDirectMessages", ({ data: { userId, partnerId, before } }) =>
	handle(async () =>
		withAuthSession(userId, (token, config) =>
			safeFetch(
				`${config.resolvedUrls.extension}messages/conversations/${partnerId}${before ? `?before=${before}` : ""}`,
				Extension.DirectMessagesApi,
				{ headers: authHeaders(token) },
			),
		),
	),
);

onMessage(
	"sendDirectMessage",
	({
		data: { userId, recipientId, body, imageAssetId, audioAssetId, replyToId },
	}) =>
		handle(async () =>
			withAuthSession(userId, (token, config) =>
				safeFetch(
					`${config.resolvedUrls.extension}messages/conversations/${recipientId}`,
					Extension.SendDirectMessageApi,
					{
						method: "POST",
						headers: authHeaders(token),
						body: JSON.stringify({
							body,
							imageAssetId,
							audioAssetId,
							replyToId,
						}),
					},
				),
			),
		),
);

onMessage("markDirectConversationRead", ({ data: { userId, partnerId } }) =>
	handle(async () => {
		await withAuthSession(userId, (token, config) =>
			safeFetch(
				`${config.resolvedUrls.extension}messages/conversations/${partnerId}/read`,
				Extension.NullDataApi,
				{ method: "POST", headers: authHeaders(token) },
			),
		);
		await expireKVCache("state", String(userId));
		return null;
	}),
);

onMessage("setDirectMessageBlock", ({ data: { userId, partnerId, blocked } }) =>
	handle(async () => {
		await withAuthSession(userId, (token, config) =>
			safeFetch(
				`${config.resolvedUrls.extension}messages/blocks/${partnerId}`,
				Extension.NullDataApi,
				{
					method: blocked ? "PUT" : "DELETE",
					headers: authHeaders(token),
				},
			),
		);
		return null;
	}),
);

onMessage("deleteDirectMessage", ({ data: { userId, messageId } }) =>
	handle(async () => {
		await withAuthSession(userId, (token, config) =>
			safeFetch(
				`${config.resolvedUrls.extension}messages/${messageId}`,
				Extension.NullDataApi,
				{ method: "DELETE", headers: authHeaders(token) },
			),
		);
		return null;
	}),
);

onMessage(
	"reportDirectMessage",
	({ data: { userId, messageId, reason, details } }) =>
		handle(async () =>
			withAuthSession(userId, (token, config) =>
				safeFetch(
					`${config.resolvedUrls.extension}messages/${messageId}/report`,
					Extension.ReportDirectMessageApi,
					{
						method: "POST",
						headers: authHeaders(token),
						body: JSON.stringify({ reason, details }),
					},
				),
			),
		),
);

const groupUrl = (base: string, path = "") => `${base}messages/groups${path}`;

onMessage("getGroupConversations", ({ data: userId }) =>
	handle(async () =>
		withAuthSession(userId, (token, config) =>
			safeFetch(
				groupUrl(config.resolvedUrls.extension),
				Extension.GroupConversationsApi,
				{ headers: authHeaders(token) },
			),
		),
	),
);

onMessage("getGroupInvites", ({ data: userId }) =>
	handle(async () =>
		withAuthSession(userId, (token, config) =>
			safeFetch(
				groupUrl(config.resolvedUrls.extension, "/invites"),
				Extension.GroupInvitesApi,
				{ headers: authHeaders(token) },
			),
		),
	),
);

onMessage("respondGroupInvite", ({ data: { userId, groupId, accept } }) =>
	handle(async () => {
		await withAuthSession(userId, (token, config) =>
			safeFetch(
				groupUrl(
					config.resolvedUrls.extension,
					`/${groupId}/${accept ? "accept" : "decline"}`,
				),
				Extension.NullDataApi,
				{ method: "POST", headers: authHeaders(token) },
			),
		);
		await expireKVCache("state", String(userId));
		return null;
	}),
);

onMessage("createGroupConversation", ({ data: { userId, name, memberIds } }) =>
	handle(async () =>
		withAuthSession(userId, (token, config) =>
			safeFetch(
				groupUrl(config.resolvedUrls.extension),
				Extension.CreateGroupApi,
				{
					method: "POST",
					headers: authHeaders(token),
					body: JSON.stringify({ name, memberIds }),
				},
			),
		),
	),
);

onMessage("getGroupChat", ({ data: { userId, groupId, before } }) =>
	handle(async () =>
		withAuthSession(userId, (token, config) =>
			safeFetch(
				groupUrl(
					config.resolvedUrls.extension,
					`/${groupId}${before ? `?before=${before}` : ""}`,
				),
				Extension.GroupChatApi,
				{ headers: authHeaders(token) },
			),
		),
	),
);

onMessage("renameGroupConversation", ({ data: { userId, groupId, name } }) =>
	handle(async () =>
		withAuthSession(userId, (token, config) =>
			safeFetch(
				groupUrl(config.resolvedUrls.extension, `/${groupId}`),
				Extension.RenameGroupApi,
				{
					method: "PUT",
					headers: authHeaders(token),
					body: JSON.stringify({ name }),
				},
			),
		),
	),
);

onMessage(
	"sendGroupMessage",
	({
		data: { userId, groupId, body, imageAssetId, audioAssetId, replyToId },
	}) =>
		handle(async () =>
			withAuthSession(userId, (token, config) =>
				safeFetch(
					groupUrl(config.resolvedUrls.extension, `/${groupId}/messages`),
					Extension.SendGroupMessageApi,
					{
						method: "POST",
						headers: authHeaders(token),
						body: JSON.stringify({
							body,
							imageAssetId,
							audioAssetId,
							replyToId,
						}),
					},
				),
			),
		),
);

onMessage("markGroupConversationRead", ({ data: { userId, groupId } }) =>
	handle(async () => {
		await withAuthSession(userId, (token, config) =>
			safeFetch(
				groupUrl(config.resolvedUrls.extension, `/${groupId}/read`),
				Extension.NullDataApi,
				{ method: "POST", headers: authHeaders(token) },
			),
		);
		await expireKVCache("state", String(userId));
		return null;
	}),
);

const setMute = (userId: number, path: string, muted: boolean) =>
	handle(async () => {
		await withAuthSession(userId, (token, config) =>
			safeFetch(
				groupUrl(config.resolvedUrls.extension, path),
				Extension.NullDataApi,
				{ method: muted ? "PUT" : "DELETE", headers: authHeaders(token) },
			),
		);
		await expireKVCache("state", String(userId));
		return null;
	});

onMessage("setGroupMuted", ({ data: { userId, groupId, muted } }) =>
	setMute(userId, `/${groupId}/mute`, muted),
);

onMessage(
	"setGroupMemberMuted",
	({ data: { userId, groupId, memberId, muted } }) =>
		setMute(userId, `/${groupId}/mutes/${memberId}`, muted),
);

onMessage("inviteGroupMember", ({ data: { userId, groupId, memberId } }) =>
	handle(async () => {
		await withAuthSession(userId, (token, config) =>
			safeFetch(
				groupUrl(config.resolvedUrls.extension, `/${groupId}/members`),
				Extension.NullDataApi,
				{
					method: "POST",
					headers: authHeaders(token),
					body: JSON.stringify({ userId: memberId }),
				},
			),
		);
		return null;
	}),
);

onMessage("removeGroupMember", ({ data: { userId, groupId, memberId } }) =>
	handle(async () => {
		await withAuthSession(userId, (token, config) =>
			safeFetch(
				groupUrl(
					config.resolvedUrls.extension,
					`/${groupId}/members/${memberId}`,
				),
				Extension.NullDataApi,
				{ method: "DELETE", headers: authHeaders(token) },
			),
		);
		await expireKVCache("state", String(userId));
		return null;
	}),
);

onMessage("deleteGroupMessage", ({ data: { userId, messageId } }) =>
	handle(async () => {
		await withAuthSession(userId, (token, config) =>
			safeFetch(
				`${config.resolvedUrls.extension}messages/group-messages/${messageId}`,
				Extension.NullDataApi,
				{ method: "DELETE", headers: authHeaders(token) },
			),
		);
		return null;
	}),
);

onMessage(
	"reportGroupMessage",
	({ data: { userId, messageId, reason, details } }) =>
		handle(async () =>
			withAuthSession(userId, (token, config) =>
				safeFetch(
					`${config.resolvedUrls.extension}messages/group-messages/${messageId}/report`,
					Extension.ReportDirectMessageApi,
					{
						method: "POST",
						headers: authHeaders(token),
						body: JSON.stringify({ reason, details }),
					},
				),
			),
		),
);
