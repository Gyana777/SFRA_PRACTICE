
'use strict';

module.exports = {
    // init: function () {
    //     $('.Gyan').on('click', function () {
    //         alert('Hii I am Gyan');
    //     });
    //     console.log('MyCustom.js alert');
    // },

    ajaxCall: function () {
    $('.subscribe-contact-us').on('click', function (e) {
        e.preventDefault();

        $.spinner().start();

        var button = $(this);
        var url = button.val();

        console.log('Ajax started');

        $.ajax({
            url: url,
            type: 'GET',
            success: function (result) {
                console.log('Ajax success call');

                // $('body').prepend('<div class="contact-us-signup-message"></div>');

                // $('.contact-us-signup-message').prepend(
                //     '<div class="contact-us-signup-alert text-center" role="alert">'
                //     + result.myFullName +
                //     '</div>'
                // );
                   $('.Gyan').html(result.renderHtml);
                $.spinner().stop();
            },
            error: function () {
                alert('ERROR');
                console.log('Ajax error call');
                $.spinner().stop();
            }
        });
    });
  }
};
