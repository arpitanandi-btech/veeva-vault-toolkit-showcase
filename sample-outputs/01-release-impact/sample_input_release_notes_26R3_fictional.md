# SAMPLE release notes (fictional, for testing these tools only)

## Workflow Task Reassignment by Delegated Users
Delegated users can now reassign object workflow tasks for change control and deviation records. This feature is Auto-on in all vaults with object workflows. Users with the Workflow: Reassign permission see a new Reassign action on the task.

## Required Verdict Reason for QA Approval Tasks
Admins can configure a mandatory verdict reason when a QA approval task is rejected. Requires configuration on the workflow task step. Supports 21 CFR Part 11 e-signature meaning capture.

## Lifecycle State Entry Criteria for Related Records
Object lifecycle entry criteria can now check fields on related records, for example blocking a Change Control from moving to In QA Approval while the impact assessment is empty. Admin Checkbox: enable in Admin > Settings.

## Periodic Review Reminder Notifications
Controlled Document lifecycle periodic review reminders now send a second notification 7 days before the periodic review date. This feature is automatically enabled for SOP and Work Instruction documents.

## Security Profile Usage Report
A new standard report lists users by security profile and permission set, including last login. Auto-on for all vaults.

## Clinical Study Milestone Templates
CTMS milestone templates can be copied between studies. Configuration required. Applies to Vault Clinical Operations only.

## Vault Loader Extract Includes Audit Fields
Vault Loader extracts now include created by and modified by fields for object records. Auto-on.

## PromoMats Claims Library Linking
PromoMats claims can be linked to multiple pieces of content. Configuration required for PromoMats vaults.

## Training Assignment Due Date Rules
Training requirement records support due date rules based on document effective date. Configuration required in Veeva Training.

## Login Audit Trail Includes Geolocation Country
The login audit trail now records the country derived from the source IP address. Auto-on.
