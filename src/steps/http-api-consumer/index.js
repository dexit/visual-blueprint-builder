/**
 * "HTTP API Consumer" WP Developer scaffold block.
 *
 * Stores `{ step: 'httpApiConsumer', vars: {...} }`. At compile time
 * (src/editor/step-compiler.js) it is expanded into a generated WordPress plugin
 * (mkdir + writeFile native steps) implementing a fetch -> transform -> ingest
 * pipeline into a custom post type, optionally on a cron schedule.
 */
import { __ } from '@wordpress/i18n';
import { registerBlockType } from '@wordpress/blocks';
import { cloud as icon } from '@wordpress/icons';
import { useBlockProps } from '@wordpress/block-editor';
import {
	Placeholder,
	TextControl,
	TextareaControl,
	ToggleControl,
	SelectControl,
	Icon,
	__experimentalVStack as VStack,
	__experimentalHStack as HStack,
	__experimentalText as Text,
	__experimentalHeading as Heading,
} from '@wordpress/components';

import metadata from './block.json';

const METHODS = [
	{ label: 'GET', value: 'GET' },
	{ label: 'POST', value: 'POST' },
	{ label: 'PUT', value: 'PUT' },
	{ label: 'PATCH', value: 'PATCH' },
	{ label: 'DELETE', value: 'DELETE' },
];

const SCHEDULES = [
	{ label: 'Run once on activation/init only', value: 'none' },
	{ label: 'Hourly (wp-cron)', value: 'hourly' },
	{ label: 'Twice daily (wp-cron)', value: 'twicedaily' },
	{ label: 'Daily (wp-cron)', value: 'daily' },
];

function Edit( { attributes, setAttributes, isSelected } ) {
	const vars = attributes.vars || {};
	const setVar = ( name, value ) =>
		setAttributes( { vars: { ...vars, [ name ]: value } } );

	return (
		<div { ...useBlockProps() }>
			<Placeholder
				preview={
					<VStack style={ { width: '100%' } } spacing={ 3 }>
						<HStack justify="left" align="center" spacing={ 3 }>
							<Icon icon={ icon } size={ 28 } className="step-icon" />
							<VStack spacing={ 1 }>
								<Text upperCase size={ 12 } weight={ 500 } color="#949494">
									{ metadata.title }
								</Text>
								{ ! isSelected && (
									<Text weight={ 600 }>
										{ `${ vars.method } ${ vars.endpoint } → ${ vars.postType }` }
									</Text>
								) }
							</VStack>
						</HStack>
						{ isSelected && (
							<VStack spacing={ 3 } style={ { width: '100%' } }>
								<Heading level={ 5 }>{ __( 'Plugin', 'wp-playground-blueprint-editor' ) }</Heading>
								<TextControl __nextHasNoMarginBottom label={ __( 'Plugin slug', 'wp-playground-blueprint-editor' ) } value={ vars.pluginName || '' } onChange={ ( v ) => setVar( 'pluginName', v ) } />
								<TextControl __nextHasNoMarginBottom label={ __( 'PHP class name', 'wp-playground-blueprint-editor' ) } value={ vars.className || '' } onChange={ ( v ) => setVar( 'className', v ) } />

								<Heading level={ 5 }>{ __( 'Request', 'wp-playground-blueprint-editor' ) }</Heading>
								<TextControl __nextHasNoMarginBottom label={ __( 'Endpoint URL', 'wp-playground-blueprint-editor' ) } value={ vars.endpoint || '' } onChange={ ( v ) => setVar( 'endpoint', v ) } />
								<SelectControl __nextHasNoMarginBottom label={ __( 'Method', 'wp-playground-blueprint-editor' ) } value={ vars.method } options={ METHODS } onChange={ ( v ) => setVar( 'method', v ) } />
								<TextareaControl __nextHasNoMarginBottom label={ __( 'Query params (key=value per line)', 'wp-playground-blueprint-editor' ) } value={ vars.queryParams || '' } onChange={ ( v ) => setVar( 'queryParams', v ) } />
								<TextareaControl __nextHasNoMarginBottom label={ __( 'Headers (Header: value per line)', 'wp-playground-blueprint-editor' ) } value={ vars.headers || '' } onChange={ ( v ) => setVar( 'headers', v ) } />
								<TextControl __nextHasNoMarginBottom label={ __( 'Auth header (e.g. Authorization: Bearer …)', 'wp-playground-blueprint-editor' ) } value={ vars.authHeader || '' } onChange={ ( v ) => setVar( 'authHeader', v ) } />
								<TextareaControl __nextHasNoMarginBottom label={ __( 'Request body (POST/PUT, raw JSON)', 'wp-playground-blueprint-editor' ) } value={ vars.bodyTemplate || '' } onChange={ ( v ) => setVar( 'bodyTemplate', v ) } />

								<Heading level={ 5 }>{ __( 'Transform & Ingest', 'wp-playground-blueprint-editor' ) }</Heading>
								<TextControl __nextHasNoMarginBottom label={ __( 'Items path in response (dot notation, blank = root array)', 'wp-playground-blueprint-editor' ) } help="e.g. data.items" value={ vars.itemsPath || '' } onChange={ ( v ) => setVar( 'itemsPath', v ) } />
								<TextControl __nextHasNoMarginBottom label={ __( 'Target post type', 'wp-playground-blueprint-editor' ) } value={ vars.postType || '' } onChange={ ( v ) => setVar( 'postType', v ) } />
								<ToggleControl __nextHasNoMarginBottom label={ __( 'Register the post type', 'wp-playground-blueprint-editor' ) } checked={ !! vars.createPostType } onChange={ ( v ) => setVar( 'createPostType', v ) } />
								<TextControl __nextHasNoMarginBottom label={ __( 'Title field key', 'wp-playground-blueprint-editor' ) } value={ vars.titleField || '' } onChange={ ( v ) => setVar( 'titleField', v ) } />
								<TextControl __nextHasNoMarginBottom label={ __( 'Content field key', 'wp-playground-blueprint-editor' ) } value={ vars.contentField || '' } onChange={ ( v ) => setVar( 'contentField', v ) } />
								<TextareaControl __nextHasNoMarginBottom label={ __( 'Meta fields (meta_key=item_field per line)', 'wp-playground-blueprint-editor' ) } value={ vars.metaFields || '' } onChange={ ( v ) => setVar( 'metaFields', v ) } />

								<Heading level={ 5 }>{ __( 'Dispatch', 'wp-playground-blueprint-editor' ) }</Heading>
								<SelectControl __nextHasNoMarginBottom label={ __( 'Schedule', 'wp-playground-blueprint-editor' ) } value={ vars.schedule } options={ SCHEDULES } onChange={ ( v ) => setVar( 'schedule', v ) } />
								<ToggleControl __nextHasNoMarginBottom label={ __( 'Also run once on init (Playground preview)', 'wp-playground-blueprint-editor' ) } checked={ !! vars.runOnInit } onChange={ ( v ) => setVar( 'runOnInit', v ) } />
							</VStack>
						) }
					</VStack>
				}
			/>
		</div>
	);
}

registerBlockType( metadata.name, {
	icon,
	edit: Edit,
} );
