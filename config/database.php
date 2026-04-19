<?php

return [
    'default' => env('DB_CONNECTION', 'mongodb'),

    'connections' => [
        'mongodb' => [
            'driver' => 'mongodb',
            'dsn' => env('DB_URI', 'mongodb://127.0.0.1:27017'),
            'database' => env('DB_DATABASE', 'stock_opname'),
            'options' => [
                'appname' => 'laravel_mongodb',
            ],
        ],

        'mysql' => [
            'driver' => 'mysql',
            // ... mysql config
        ],
    ],
];