# MM-62358

Kickoff: https://mattermost.atlassian.net/jira/browse/MM-62358

## Key

MM-62358

## Summary

Allow admins to create default sidebar categories and assign channels to them

## Issue type

Design

## Status

Open

## Priority

Low

## Assignee

Matt Birtch

## Reporter

Matt Birtch

## Creator

Matt Birtch

## Label

needs-ux

## Parent epic

None. The Parent field is empty and the Epic Link field is empty.

## Linked issues

None.

## Remote links

None.

## Acceptance criteria

None. This issue has no acceptance criteria field, and the description has no acceptance criteria section.

## Comments

None.

## Attachment

Filename: image-20241220-183900.png
Author: Eric Sethna
Type: image/png
The description shows this image under Channel actions.
Content: https://mattermost.atlassian.net/rest/api/3/attachment/content/60120

## Description

## Problem to Solve

When using the channel category functionality, it lacks the ability to set the channel category **for everyone**. Customers would like the ability to set a channel category for a channel and have that populate globally for every member in that channel.

* Channel management becomes complicated if everyone doesn’t see the same categorization
* More operational efficient of channel categories are shared with the team
* Customers have a large number of channels related to a single concept or project. Every user has to create their own category right now and add those channels manually to it.

## Proposed Solution

* Allow team admins to create categories that are available team-wide for better organization
* Allow existing and new channels to be added to team-wide categories
* Allow existing categories to be promoted as team-wide categories (TBD who should be able to do this)
* Allow system admins to manage all categories in the channels view

## Resources

* [Productboard requests](https://mattermost.productboard.com/entity-detail/features/18601069)
* [Related conversation on hub](https://hub.mattermost.com/private-core/pl/u37n4wfkefyttc3yyanzxjz9so)

## Related Functions and Designs

- Team Settings + Default Channels: https://www.figma.com/design/geEpaM4d25pEavBI8Gbh3I/Default-Channels---Team-Settings?node-id=901-107225&t=XXATrdgAkt7QDUMh-4
- Channel actions to add channel to category on join: https://docs.mattermost.com/collaborate/create-channels.html#automate-with-channel-actions

Channel actions:

The description includes a screenshot of channel actions (image-20241220-183900.png).

## Document links

The kickoff message includes this Jira URL and no other document links:

https://mattermost.atlassian.net/jira/browse/MM-62358

Links named in the description:

- https://mattermost.productboard.com/entity-detail/features/18601069
- https://hub.mattermost.com/private-core/pl/u37n4wfkefyttc3yyanzxjz9so
- https://www.figma.com/design/geEpaM4d25pEavBI8Gbh3I/Default-Channels---Team-Settings?node-id=901-107225&t=XXATrdgAkt7QDUMh-4
- https://docs.mattermost.com/collaborate/create-channels.html#automate-with-channel-actions
