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

import { AvatarPoses } from "@kiln/schemas";
import { onMessage } from "@/utils/messaging";
import { handle, safeFetch, withAuthSession } from "./shared";

onMessage("getMyAvatarPoses", ({ data: userId }) =>
	handle(() =>
		withAuthSession(userId, (token, config) =>
			safeFetch(
				`${config.resolvedUrls.extension}avatar-poses/me`,
				AvatarPoses.MyPosesSchema,
				{ headers: { Authorization: `Bearer ${token}` } },
			),
		),
	),
);

onMessage("setAvatarPose", ({ data }) =>
	handle(() =>
		withAuthSession(data.userId, (token, config) =>
			safeFetch(
				`${config.resolvedUrls.extension}avatar-poses/me`,
				AvatarPoses.MyPosesSchema,
				{
					method: "PUT",
					headers: { Authorization: `Bearer ${token}` },
					body: JSON.stringify({ poseId: data.poseId }),
				},
			),
		),
	),
);
